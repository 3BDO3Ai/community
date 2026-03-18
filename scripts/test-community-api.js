const fs = require("fs");
const path = require("path");

function parseEnv(content) {
  const out = {};
  content.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;
    const idx = trimmed.indexOf("=");
    if (idx === -1) return;
    out[trimmed.slice(0, idx)] = trimmed.slice(idx + 1);
  });
  return out;
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function summarizeBody(body) {
  if (!body || typeof body !== "object") return "";
  if (typeof body.message === "string") return body.message;
  if (typeof body.error === "string") return body.error;
  if (body.errors && typeof body.errors === "object") {
    return Object.entries(body.errors)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
      .join(" | ");
  }
  return "";
}

async function runCall(fetchFn, config) {
  const { name, method, url, headers, body } = config;
  const started = Date.now();
  try {
    const res = await fetchFn(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const duration = Date.now() - started;
    const json = safeJson(text);

    return {
      name,
      method,
      url,
      status: res.status,
      ok: res.ok,
      duration,
      body: json ?? text,
      summary: summarizeBody(json),
    };
  } catch (error) {
    return {
      name,
      method,
      url,
      status: -1,
      ok: false,
      duration: Date.now() - started,
      body: String(error?.message || error),
      summary: String(error?.message || error),
    };
  }
}

(async () => {
  const envPath = path.resolve(__dirname, "..", ".env.local");
  const env = parseEnv(fs.readFileSync(envPath, "utf8"));

  const API_BASE = (env.NEXT_PUBLIC_API_ENDPOINT || "https://admin.delveng.com/api/development").replace(/\/+$/, "");
  const ROOT_BASE = API_BASE.replace(/\/api\/development\/?$/i, "").replace(/\/api\/?$/i, "");

  const TOKEN =
    process.env.TEST_TOKEN ||
    "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJodHRwczovL2FkbWluLmRlbHZlbmcuY29tL2FwaS9kZXZlbG9wbWVudC9sb2dpbiIsImlhdCI6MTc3MzcwMDQwNiwibmJmIjoxNzczNzAwNDA2LCJqdGkiOiJ6OGdsSUdEdXJSdXQydGIxIiwic3ViIjoiOTk1IiwicHJ2IjoiNDBhOTdmY2EyZDQyNGU3NzhhMDdhMGEyZjEyZGM1MTdhODVjYmRjMSJ9.guBrJQigjRwyDzhLw4gtOUeb0UD_SSE6tODsJwOH_yw";

  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "x-api-key": env.NEXT_PUBLIC_API_KEY || "",
    Authorization: `Bearer ${TOKEN}`,
  };

  const fetchFn = global.fetch || (await import("node-fetch")).default;
  const results = [];

  // discovery
  results.push(
    await runCall(fetchFn, {
      name: "Get Community Feed",
      method: "GET",
      url: `${API_BASE}/panel/community/feed?sort=recent&per_page=15&page=1`,
      headers,
    })
  );

  const featured = await runCall(fetchFn, {
    name: "Get Featured Channels",
    method: "GET",
    url: `${API_BASE}/panel/community/featured-channels`,
    headers,
  });
  results.push(featured);

  const listChannels = await runCall(fetchFn, {
    name: "List All Channels",
    method: "GET",
    url: `${API_BASE}/panel/community/channels?per_page=12&page=1`,
    headers,
  });
  results.push(listChannels);

  let channelId = "";
  let channelSlug = "";
  const channelsData = listChannels.body && listChannels.body.data;
  if (Array.isArray(channelsData) && channelsData.length > 0) {
    const first = channelsData[0];
    channelId = String(first.id || "");
    channelSlug = String(first.slug || "");
  }

  if (channelSlug) {
    results.push(
      await runCall(fetchFn, {
        name: "Get Channel Details",
        method: "GET",
        url: `${API_BASE}/panel/community/channels/${encodeURIComponent(channelSlug)}`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Get Channel Posts",
        method: "GET",
        url: `${API_BASE}/panel/community/channels/${encodeURIComponent(channelSlug)}/posts?sort=recent&per_page=15&page=1`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Get Channel Members",
        method: "GET",
        url: `${API_BASE}/panel/community/channels/${encodeURIComponent(channelSlug)}/members?sort=recent_joins&per_page=20&page=1`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Get Top Contributors",
        method: "GET",
        url: `${API_BASE}/panel/community/channels/${encodeURIComponent(channelSlug)}/top-contributors`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Get Channel Activity",
        method: "GET",
        url: `${API_BASE}/panel/community/channels/${encodeURIComponent(channelSlug)}/activity`,
        headers,
      })
    );
  }

  if (channelId) {
    results.push(
      await runCall(fetchFn, {
        name: "Join Channel",
        method: "POST",
        url: `${API_BASE}/panel/community/channels/${channelId}/join`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Leave Channel",
        method: "POST",
        url: `${API_BASE}/panel/community/channels/${channelId}/leave`,
        headers,
      })
    );
  }

  // posts flow
  const createPost = await runCall(fetchFn, {
    name: "Create Post",
    method: "POST",
    url: `${API_BASE}/panel/community/posts`,
    headers,
    body: {
      title: `API Test Post ${Date.now()}`,
      description: "Automated API tester post body",
      channel_id: Number(channelId || 0) || 5,
      type: "discussion",
      tags: ["api-test"],
      attachments: [],
    },
  });
  results.push(createPost);

  let postId = "";
  const createPostData = createPost.body && createPost.body.data;
  if (createPostData && typeof createPostData === "object" && createPostData.id) {
    postId = String(createPostData.id);
  }

  const myPosts = await runCall(fetchFn, {
    name: "Get My Posts",
    method: "GET",
    url: `${API_BASE}/panel/community/my-posts?status=all&per_page=15&page=1`,
    headers,
  });
  results.push(myPosts);

  if (!postId) {
    const myPostsData = myPosts.body && myPosts.body.data;
    if (Array.isArray(myPostsData) && myPostsData[0]?.id) {
      postId = String(myPostsData[0].id);
    }
  }

  if (postId) {
    results.push(
      await runCall(fetchFn, {
        name: "Get Post Details",
        method: "GET",
        url: `${API_BASE}/panel/community/posts/${postId}`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Update Post",
        method: "PUT",
        url: `${API_BASE}/panel/community/posts/${postId}`,
        headers,
        body: {
          title: `API Test Post Updated ${Date.now()}`,
          description: "Updated via automated API tester",
          tags: ["api-test", "updated"],
        },
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Like Post",
        method: "POST",
        url: `${API_BASE}/panel/community/posts/${postId}/like`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Bookmark Post",
        method: "POST",
        url: `${API_BASE}/panel/community/posts/${postId}/bookmark`,
        headers,
      })
    );

    results.push(
      await runCall(fetchFn, {
        name: "Report Post",
        method: "POST",
        url: `${API_BASE}/panel/community/posts/${postId}/report`,
        headers,
        body: {
          reason: "spam",
          description: "Automated report from API tester",
        },
      })
    );

    const addComment = await runCall(fetchFn, {
      name: "Add Comment",
      method: "POST",
      url: `${API_BASE}/panel/community/posts/${postId}/comments`,
      headers,
      body: {
        description: "Automated API tester comment",
        parent_id: null,
        attach: null,
      },
    });
    results.push(addComment);

    let commentId = "";
    const addCommentData = addComment.body && addComment.body.data;
    if (addCommentData && typeof addCommentData === "object" && addCommentData.id) {
      commentId = String(addCommentData.id);
    }

    if (commentId) {
      results.push(
        await runCall(fetchFn, {
          name: "Update Comment",
          method: "PUT",
          url: `${API_BASE}/panel/community/comments/${commentId}`,
          headers,
          body: {
            description: "Updated automated API tester comment",
          },
        })
      );

      results.push(
        await runCall(fetchFn, {
          name: "Like Comment",
          method: "POST",
          url: `${API_BASE}/panel/community/comments/${commentId}/like`,
          headers,
        })
      );

      results.push(
        await runCall(fetchFn, {
          name: "Mark as Solution",
          method: "POST",
          url: `${API_BASE}/panel/community/comments/${commentId}/mark-solution`,
          headers,
        })
      );

      results.push(
        await runCall(fetchFn, {
          name: "Pin Comment",
          method: "POST",
          url: `${API_BASE}/panel/community/comments/${commentId}/pin`,
          headers,
        })
      );

      results.push(
        await runCall(fetchFn, {
          name: "Delete Comment",
          method: "DELETE",
          url: `${API_BASE}/panel/community/comments/${commentId}`,
          headers,
        })
      );
    }

    results.push(
      await runCall(fetchFn, {
        name: "Delete Post",
        method: "DELETE",
        url: `${API_BASE}/panel/community/posts/${postId}`,
        headers,
      })
    );
  }

  // search and tags
  results.push(
    await runCall(fetchFn, {
      name: "Global Search",
      method: "GET",
      url: `${API_BASE}/panel/community/search?query=api-test&type=all&per_page=15&page=1`,
      headers,
    })
  );

  results.push(
    await runCall(fetchFn, {
      name: "Get Tags",
      method: "GET",
      url: `${API_BASE}/panel/community/tags`,
      headers,
    })
  );

  results.push(
    await runCall(fetchFn, {
      name: "Get My Bookmarks",
      method: "GET",
      url: `${API_BASE}/panel/community/my-bookmarks?per_page=15&page=1`,
      headers,
    })
  );

  const notifications = await runCall(fetchFn, {
    name: "Get Notifications",
    method: "GET",
    url: `${API_BASE}/panel/community/notifications?type=all&unread=false&per_page=20&page=1`,
    headers,
  });
  results.push(notifications);

  let notificationId = "";
  const notificationsData = notifications.body && notifications.body.data;
  if (Array.isArray(notificationsData) && notificationsData[0]?.id) {
    notificationId = String(notificationsData[0].id);
  }

  if (notificationId) {
    results.push(
      await runCall(fetchFn, {
        name: "Mark Notification Read",
        method: "POST",
        url: `${API_BASE}/panel/community/notifications/${notificationId}/mark-read`,
        headers,
      })
    );
  }

  results.push(
    await runCall(fetchFn, {
      name: "Mark All Read",
      method: "POST",
      url: `${API_BASE}/panel/community/notifications/mark-all-read`,
      headers,
    })
  );

  // admin endpoints (root)
  results.push(
    await runCall(fetchFn, {
      name: "Admin Get All Posts (Moderation)",
      method: "GET",
      url: `${ROOT_BASE}/admin/community/posts?status=flagged&per_page=20&page=1`,
      headers,
    })
  );

  results.push(
    await runCall(fetchFn, {
      name: "Admin Get Reports",
      method: "GET",
      url: `${ROOT_BASE}/admin/community/reports?status=pending&type=post&per_page=20&page=1`,
      headers,
    })
  );

  // summary
  console.log("\n=== COMMUNITY API TEST SUMMARY ===");
  const rows = results.map((r) => ({
    name: r.name,
    status: r.status,
    ok: r.ok,
    ms: r.duration,
    summary: r.summary,
  }));
  console.table(rows);

  const outputPath = path.resolve(__dirname, "community-api-results.json");
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), "utf8");
  console.log(`\nDetailed results written to: ${outputPath}`);
})();
