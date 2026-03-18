import {
  type CommunityAuthor,
  type CommunityCatalogChannel,
  type CommunityChannelAboutSection,
  type CommunityChannelCategory,
  type CommunityChannel,
  type CommunityChannelDiscipline,
  type CommunityChannelModerator,
  type CommunityChannelPerson,
  type CommunityChannelsCatalogData,
  type CommunityComment,
  type CommunityPost,
  type CommunityScreenData,
  type CommunitySingleChannelData,
} from "@/types/Community"

const currentUser: CommunityAuthor = {
  id: "user-current",
  name: "Mariam Hassan",
  role: "Mechanical Engineering Student",
  avatar: "/images/community/avatar-sarah.png",
  isCurrentUser: true,
}

const sarahAdel: CommunityAuthor = {
  id: "author-sarah",
  name: "Sarah Adel",
  role: "Mechanical Engineering Student",
  avatar: "/images/community/avatar-sarah.png",
}

const ahmedNabil: CommunityAuthor = {
  id: "author-ahmed",
  name: "Ahmed Nabil",
  role: "HVAC Engineer",
  avatar: "/images/community/avatar-sarah.png",
}

const nouranTarek: CommunityAuthor = {
  id: "author-nouran",
  name: "Nouran Tarek",
  role: "Structural Engineer",
  avatar: "/images/community/avatar-sarah.png",
}

const marcusJohnson: CommunityAuthor = {
  id: "author-marcus",
  name: "Marcus Johnson",
  role: "Software Engineer",
  avatar: "/images/community/avatar-marcus.png",
}

function createComment(
  id: string,
  author: CommunityAuthor,
  content: string,
  createdAtLabel: string,
  likes: number,
  isAnswer = false
): CommunityComment {
  return {
    id,
    author,
    content,
    createdAtLabel,
    likes,
    isAnswer,
  }
}

const posts: CommunityPost[] = [
  {
    id: "post-fea-convergence",
    title: "Best practices for FEA mesh convergence in structural analysis?",
    excerpt:
      "I'm working on my final year project involving stress analysis of a bridge truss. I'm using ANSYS and struggling with mesh convergence. What are your recommended practices for ensuring accurate results without excessive computation time?",
    body:
      "I already refined the mesh around the joints and load application zones, but my stress values still move quite a lot between iterations. I want a workflow that helps me justify the final mesh in my report.",
    type: "question",
    status: "answered",
    badges: ["solved"],
    channelSlug: "structural-engineering",
    channelName: "Structural Engineering",
    tags: ["FEA", "ANSYS", "Structural Analysis", "Structure"],
    author: sarahAdel,
    createdAtLabel: "about 2 hours ago",
    likes: 18,
    commentsCount: 8,
    isLikedByDefault: false,
    comments: [
      createComment(
        "comment-fea-1",
        nouranTarek,
        "Start with a coarse global mesh, then refine only around stress concentrations and compare strain energy or displacement trends instead of single peak stress values.",
        "1 hour ago",
        12,
        true
      ),
      createComment(
        "comment-fea-2",
        ahmedNabil,
        "Document the element type, mesh sizing rules, and convergence target in a small table. That makes your final choice much easier to defend later.",
        "48 minutes ago",
        7
      ),
    ],
  },
  {
    id: "post-bridge-review",
    title: "Can someone review my steel bridge detailing sheet before submission?",
    excerpt:
      "I updated the section callouts, weld notes, and connection details, but I want a second opinion before I submit the final board to my instructor.",
    body:
      "The project is for a medium-span pedestrian bridge. I am mostly concerned about readability and whether the note hierarchy is clear enough for fabrication review.",
    type: "project",
    status: "answered",
    badges: ["helpful"],
    channelSlug: "general-discussion",
    channelName: "General Discussion",
    tags: ["Steel Design", "Detailing", "Bridge", "Review"],
    author: nouranTarek,
    createdAtLabel: "about 5 hours ago",
    likes: 26,
    commentsCount: 6,
    isLikedByDefault: true,
    comments: [
      createComment(
        "comment-bridge-1",
        sarahAdel,
        "The section markers are clear, but the weld note block could use stronger contrast and a little more spacing from the edge title.",
        "3 hours ago",
        9,
        true
      ),
      createComment(
        "comment-bridge-2",
        currentUser,
        "I would also add one enlarged connection detail around the support. That part will probably get the most review comments.",
        "2 hours ago",
        4
      ),
    ],
  },
  {
    id: "post-hvac-duct-static-pressure",
    title: "How do you size duct branches without overshooting static pressure?",
    excerpt:
      "I am practicing on a mixed-use building and my branch sizing keeps pushing the fan selection higher than expected. I want to understand the balancing logic better.",
    body:
      "I have the zones, airflow values, and a preliminary shaft layout. The problem is keeping velocities acceptable while not inflating pressure losses too much.",
    type: "question",
    status: "unanswered",
    badges: [],
    channelSlug: "hvac-system-design",
    channelName: "HVAC System Design",
    tags: ["HVAC", "Duct Design", "Static Pressure"],
    author: ahmedNabil,
    createdAtLabel: "about 8 hours ago",
    likes: 11,
    commentsCount: 2,
    isLikedByDefault: false,
    comments: [
      createComment(
        "comment-hvac-1",
        currentUser,
        "Interested in this too. I keep ending up with noisy branches whenever I reduce the size aggressively.",
        "6 hours ago",
        2
      ),
      createComment(
        "comment-hvac-2",
        nouranTarek,
        "Share your main trunk velocities if you can. The branch issue might actually start upstream.",
        "5 hours ago",
        1
      ),
    ],
  },
  {
    id: "post-bms-dashboard",
    title: "Sharing a first pass of my building management dashboard wireframe",
    excerpt:
      "I combined alarm summaries, occupancy trends, and energy use into one operator dashboard. Looking for feedback on information hierarchy before I move to a polished prototype.",
    body:
      "This is for a capstone project focused on commercial facilities. My main goal is reducing operator response time when multiple systems trigger alerts at once.",
    type: "discussion",
    status: "answered",
    badges: ["helpful"],
    channelSlug: "building-management-1",
    channelName: "Building Management",
    tags: ["BMS", "Dashboard", "UX", "Energy"],
    author: currentUser,
    createdAtLabel: "yesterday",
    likes: 32,
    commentsCount: 5,
    isLikedByDefault: false,
    comments: [
      createComment(
        "comment-bms-1",
        ahmedNabil,
        "The top summary row works well. I would bring critical alarms closer to the upper left so it becomes the first scanning point.",
        "20 hours ago",
        8,
        true
      ),
      createComment(
        "comment-bms-2",
        sarahAdel,
        "Nice direction. Maybe separate comfort metrics from energy metrics with a stronger visual divider.",
        "18 hours ago",
        5
      ),
    ],
  },
  {
    id: "post-site-log-template",
    title: "Template for organizing weekly site progress logs",
    excerpt:
      "I turned my construction supervision notes into a simple template with manpower, blockers, safety observations, and material status. Sharing it in case it helps others.",
    body:
      "The template is meant for small and mid-size projects where you want a fast daily rhythm without building a full project controls system.",
    type: "project",
    status: "answered",
    badges: ["solved"],
    channelSlug: "building-management-2",
    channelName: "Building Management",
    tags: ["Site Management", "Template", "Planning"],
    author: sarahAdel,
    createdAtLabel: "2 days ago",
    likes: 15,
    commentsCount: 3,
    isLikedByDefault: false,
    comments: [
      createComment(
        "comment-site-1",
        currentUser,
        "This is useful. The blockers section is exactly what my team keeps forgetting to document.",
        "1 day ago",
        3,
        true
      ),
    ],
  },
]

const channels: CommunityChannel[] = [
  {
    id: "channel-general-discussion",
    slug: "general-discussion",
    name: "General Discussion",
    description: "Introduce yourself, ask broad questions, and share wins from your learning journey.",
    image: "/images/community/channel-general.png",
    visualStyle: "cover",
    membersCount: 8342,
    membersLabel: "8,342 members",
    joinedByDefault: true,
  },
  {
    id: "channel-hvac",
    slug: "hvac-system-design",
    name: "HVAC System Design",
    description: "Sizing, load calculations, duct routing, and practical HVAC design discussion.",
    image: "/images/community/channel-hvac.svg",
    visualStyle: "icon",
    membersCount: 3421,
    membersLabel: "3,421 members",
  },
  {
    id: "channel-building-management-1",
    slug: "building-management-1",
    name: "Building Management",
    description: "Operations, controls, and facilities workflows for modern building systems.",
    image: "/images/community/channel-building-1.svg",
    visualStyle: "icon",
    membersCount: 3421,
    membersLabel: "3,421 members",
  },
  {
    id: "channel-building-management-2",
    slug: "building-management-2",
    name: "Building Management",
    description: "Construction coordination, handover, and operational readiness discussions.",
    image: "/images/community/channel-building-2.svg",
    visualStyle: "icon",
    membersCount: 3421,
    membersLabel: "3,421 members",
  },
  {
    id: "channel-building-management-3",
    slug: "building-management-3",
    name: "Building Management",
    description: "Building analytics, maintenance planning, and performance optimization.",
    image: "/images/community/channel-building-3.svg",
    visualStyle: "icon",
    membersCount: 3421,
    membersLabel: "3,421 members",
  },
]

const sortOptions: CommunityScreenData["sortOptions"] = [
  { key: "recent", label: "Recent" },
  { key: "popular", label: "Popular" },
  { key: "most-helpful", label: "Most Helpful" },
  { key: "unanswered", label: "Unanswered" },
  { key: "answered", label: "Answered" },
]

const tagOptions = [
  "All Tags",
  "FEA",
  "ANSYS",
  "Structural Analysis",
  "HVAC",
  "BMS",
  "Dashboard",
  "Site Management",
  "Template",
]

const typeOptions: CommunityScreenData["typeOptions"] = [
  { value: "all", label: "All Posts" },
  { value: "question", label: "Question" },
  { value: "discussion", label: "Discussion" },
  { value: "project", label: "Project" },
]

export function getCommunityScreenData(): CommunityScreenData {
  return {
    currentUser,
    posts,
    channels,
    sortOptions,
    tagOptions,
    typeOptions,
  }
}

const catalogCategories: CommunityChannelCategory[] = [
  { id: "all", name: "All Channels", channelsCount: 18 },
  { id: "general", name: "General Channels", channelsCount: 5 },
]

const catalogDisciplines: CommunityChannelDiscipline[] = [
  { id: "mechanical-engineering", name: "Mechanical Engineering", channelsCount: 5 },
  { id: "electrical-engineering", name: "Electrical Engineering", channelsCount: 4 },
  { id: "structural-engineering", name: "Structural Engineering", channelsCount: 4 },
  { id: "architecture", name: "Architecture", channelsCount: 4 },
]

const catalogChannels: CommunityCatalogChannel[] = [
  {
    id: "catalog-channel-building-management-a",
    slug: "building-management",
    name: "Building Management",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-building-1.svg",
    visualStyle: "icon",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "Structural Engineering",
    joinedByDefault: false,
  },
  {
    id: "catalog-channel-general-discussion",
    slug: "general-discussion",
    name: "General Discussion",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-general.png",
    visualStyle: "cover",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "General Channels",
    joinedByDefault: true,
  },
  {
    id: "catalog-channel-hvac-system-design",
    slug: "hvac-system-design",
    name: "HVAC System Design",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-hvac.svg",
    visualStyle: "icon",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "Mechanical Engineering",
    joinedByDefault: false,
  },
  {
    id: "catalog-channel-building-management-b",
    slug: "building-management-2",
    name: "Building Management",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-building-2.svg",
    visualStyle: "icon",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "Electrical Engineering",
    joinedByDefault: false,
  },
  {
    id: "catalog-channel-structural-engineering",
    slug: "structural-engineering",
    name: "Structural Engineering",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-building-1.svg",
    visualStyle: "icon",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "Structural Engineering",
    joinedByDefault: true,
  },
  {
    id: "catalog-channel-building-management-c",
    slug: "building-management-3",
    name: "Building Management",
    description: "General engineering topics and community discussions",
    image: "/images/community/channel-building-3.svg",
    visualStyle: "icon",
    membersCount: 12456,
    membersLabel: "12,456",
    postsCount: 1823,
    discipline: "Electrical Engineering",
    joinedByDefault: false,
  },
]

const sharedMembers: CommunityChannelPerson[] = [
  { id: "member-1", name: "Sarah Chen", role: "Mechanical Engineering Student", avatar: "/images/community/avatar-sarah.png" },
  { id: "member-2", name: "Marcus Johnson", role: "Software Engineer", avatar: "/images/community/avatar-marcus.png" },
  { id: "member-3", name: "Lina Omar", role: "Electrical Engineering Student", avatar: "/images/community/avatar-sarah.png" },
  { id: "member-4", name: "Noah Adel", role: "Building Systems Student", avatar: "/images/community/avatar-sarah.png" },
  { id: "member-5", name: "Aya Mostafa", role: "Mechanical Engineering Student", avatar: "/images/community/avatar-sarah.png" },
  { id: "member-6", name: "Karim Saeed", role: "Civil Engineering Student", avatar: "/images/community/avatar-sarah.png" },
]

const sharedModerators: CommunityChannelModerator[] = [
  { id: "moderator-1", name: "Sarah Chen", role: "Mechanical Engineering Student", avatar: "/images/community/avatar-sarah.png", badgeLabel: "Moderator" },
  { id: "moderator-2", name: "Marcus Johnson", role: "Software Engineer", avatar: "/images/community/avatar-marcus.png", badgeLabel: "Moderator" },
]

const sharedAbout: CommunityChannelAboutSection = {
  summary: "Learn heating, ventilation, and air conditioning fundamentals",
  learnItems: [
    "Core concepts and fundamentals",
    "Industry best practices and standards",
    "Real-world applications and case studies",
    "Hands-on projects and assignments",
  ],
  guidelines: [
    "Be respectful and professional",
    "Stay on topic and relevant to the course",
    "Share knowledge and help others learn",
    "No spam or self-promotion",
  ],
}

const channelTracksBySlug: Record<string, string[]> = {
  "general-discussion": ["design", "supervision"],
  "hvac-system-design": ["design", "supervision"],
  "building-management": ["operations", "management"],
  "building-management-2": ["operations", "maintenance"],
  "structural-engineering": ["design", "analysis"],
  "building-management-3": ["automation", "management"],
}

const channelTopicsBySlug: Record<string, string[]> = {
  "general-discussion": ["All Topics", "System Efficiency", "Maintenance", "Refrigeration", "Equipment Setup", "Software"],
  "hvac-system-design": ["All Topics", "System Efficiency", "Maintenance", "Refrigeration", "Equipment Setup", "Software"],
  "building-management": ["All Topics", "Operations", "BMS", "Asset Planning"],
  "building-management-2": ["All Topics", "Construction", "Handover", "Coordination"],
  "structural-engineering": ["All Topics", "FEA", "Steel", "Concrete"],
  "building-management-3": ["All Topics", "Energy", "Automation", "Analytics"],
}

export function getCommunityChannelsCatalogData(): CommunityChannelsCatalogData {
  return {
    channels: catalogChannels,
    categories: catalogCategories,
    disciplines: catalogDisciplines,
  }
}

export function getCommunitySingleChannelData(channelId: string): CommunitySingleChannelData | null {
  const channel = catalogChannels.find((item) => item.slug === channelId || item.id === channelId)
  if (!channel) return null

  const channelPosts = posts.filter((post) => post.channelSlug === channel.slug)

  return {
    channel,
    tracks: channelTracksBySlug[channel.slug] ?? ["design"],
    topics: channelTopicsBySlug[channel.slug] ?? ["All Topics"],
    posts: channelPosts.length > 0 ? channelPosts : posts.slice(0, 3),
    members: sharedMembers,
    moderators: sharedModerators,
    about: sharedAbout,
  }
}