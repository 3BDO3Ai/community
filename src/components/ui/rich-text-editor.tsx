"use client"

import * as React from "react"
import {
  InitialConfigType,
  LexicalComposer
} from "@lexical/react/LexicalComposer"
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin"
import { ContentEditable } from "@lexical/react/LexicalContentEditable"
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin"
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin"
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { ListPlugin } from "@lexical/react/LexicalListPlugin"
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin"
import { $generateHtmlFromNodes, $generateNodesFromDOM } from "@lexical/html"
import { HeadingNode, QuoteNode } from "@lexical/rich-text"
import { ListItemNode, ListNode } from "@lexical/list"
import {
  LinkNode,
  AutoLinkNode,
  $isLinkNode,
  TOGGLE_LINK_COMMAND
} from "@lexical/link"
import { $setBlocksType } from "@lexical/selection"
import {
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  EditorState,
  SerializedEditorState,
  ParagraphNode,
  TextNode,
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  $isTextNode,
  LexicalEditor
} from "lexical"
import {
  $createHeadingNode,
  $isHeadingNode,
  HeadingTagType
} from "@lexical/rich-text"
import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND
} from "@lexical/list"
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Undo,
  Redo,
  Strikethrough,
  Subscript,
  Superscript,
  Link,
  Unlink,
  ChevronDown,
  Heading1,
  Heading2,
  Heading3,
  Type,
  Palette
} from "lucide-react"
import { cn } from "@/lib/utils"
import { editorTheme } from "@/components/editor/themes/editor-theme"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// Font families
const FONT_FAMILIES = [
  { label: "Default", value: "" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "Times New Roman, serif" },
  { label: "Courier New", value: "Courier New, monospace" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
  { label: "Trebuchet MS", value: "Trebuchet MS, sans-serif" }
]

// Font sizes
const FONT_SIZES = [
  { label: "12px", value: "12px" },
  { label: "14px", value: "14px" },
  { label: "16px", value: "16px" },
  { label: "18px", value: "18px" },
  { label: "20px", value: "20px" },
  { label: "24px", value: "24px" },
  { label: "28px", value: "28px" },
  { label: "32px", value: "32px" },
  { label: "36px", value: "36px" }
]

// Colors
const TEXT_COLORS = [
  "#000000",
  "#374151",
  "#6B7280",
  "#9CA3AF",
  "#DC2626",
  "#EA580C",
  "#D97706",
  "#CA8A04",
  "#16A34A",
  "#059669",
  "#0D9488",
  "#0891B2",
  "#2563EB",
  "#4F46E5",
  "#7C3AED",
  "#9333EA",
  "#C026D3",
  "#DB2777",
  "#E11D48"
]

const BG_COLORS = [
  "transparent",
  "#FEF2F2",
  "#FFF7ED",
  "#FFFBEB",
  "#F7FEE7",
  "#ECFDF5",
  "#F0FDFA",
  "#ECFEFF",
  "#EFF6FF",
  "#EEF2FF",
  "#F5F3FF",
  "#FAF5FF",
  "#FDF4FF",
  "#FCE7F3",
  "#FFE4E6"
]

// Toolbar Button Component
function ToolbarButton({
  onClick,
  isActive,
  disabled,
  children,
  title,
  className
}: {
  onClick: () => void
  isActive?: boolean
  disabled?: boolean
  children: React.ReactNode
  title: string
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "p-1.5 rounded-md transition-colors",
        "hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed",
        isActive && "bg-slate-200 text-primary",
        className
      )}
    >
      {children}
    </button>
  )
}

// Divider
function ToolbarDivider() {
  return <div className="w-px h-5 bg-slate-200 mx-1" />
}

// Dropdown Select
function ToolbarSelect({
  value,
  options,
  onChange,
  title,
  className
}: {
  value: string
  options: { label: string; value: string }[]
  onChange: (value: string) => void
  title: string
  className?: string
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      title={title}
      className={cn(
        "h-7 px-2 text-xs rounded-md border border-slate-200 bg-white",
        "hover:bg-slate-50 focus:outline-none focus:ring-1 focus:ring-primary/30",
        className
      )}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}

// Color Picker
function ColorPicker({
  colors,
  selectedColor,
  onSelect,
  trigger
}: {
  colors: string[]
  selectedColor: string
  onSelect: (color: string) => void
  trigger: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <div className="grid grid-cols-5 gap-1">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                onSelect(color)
                setOpen(false)
              }}
              className={cn(
                "w-6 h-6 rounded border border-slate-200 transition-transform hover:scale-110",
                selectedColor === color && "ring-2 ring-primary ring-offset-1"
              )}
              style={{
                backgroundColor: color === "transparent" ? "white" : color,
                backgroundImage:
                  color === "transparent"
                    ? "linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)"
                    : undefined,
                backgroundSize: color === "transparent" ? "8px 8px" : undefined,
                backgroundPosition:
                  color === "transparent"
                    ? "0 0, 0 4px, 4px -4px, -4px 0px"
                    : undefined
              }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Link Editor
function LinkEditor({
  editor,
  isLink
}: {
  editor: LexicalEditor
  isLink: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [url, setUrl] = React.useState("")

  const insertLink = () => {
    if (url) {
      editor.dispatchCommand(TOGGLE_LINK_COMMAND, url)
    }
    setUrl("")
    setOpen(false)
  }

  const removeLink = () => {
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, null)
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="Insert Link"
            className={cn(
              "p-1.5 rounded-md transition-colors",
              "hover:bg-slate-100",
              isLink && "bg-slate-200 text-primary"
            )}
          >
            <Link className="h-4 w-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" align="start">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-600">URL</label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="h-8 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  insertLink()
                }
              }}
            />
            <Button size="sm" className="w-full h-8" onClick={insertLink}>
              Insert Link
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      {isLink && (
        <ToolbarButton title="Remove Link" onClick={removeLink}>
          <Unlink className="h-4 w-4" />
        </ToolbarButton>
      )}
    </>
  )
}

// Block Type Selector
function BlockTypeSelector({ editor }: { editor: LexicalEditor }) {
  const [blockType, setBlockType] = React.useState("paragraph")
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const selection = $getSelection()
        if ($isRangeSelection(selection)) {
          const anchorNode = selection.anchor.getNode()
          const element =
            anchorNode.getKey() === "root"
              ? anchorNode
              : anchorNode.getTopLevelElementOrThrow()

          if ($isHeadingNode(element)) {
            setBlockType(element.getTag())
          } else {
            setBlockType(element.getType())
          }
        }
      })
    })
  }, [editor])

  const formatBlock = (type: string) => {
    editor.update(() => {
      const selection = $getSelection()
      if ($isRangeSelection(selection)) {
        if (type === "paragraph") {
          $setBlocksType(selection, () => $createParagraphNode())
        } else if (type.startsWith("h")) {
          $setBlocksType(selection, () =>
            $createHeadingNode(type as HeadingTagType)
          )
        }
      }
    })
    setOpen(false)
  }

  const blockTypes = [
    { type: "paragraph", label: "Paragraph", icon: Type },
    { type: "h1", label: "Heading 1", icon: Heading1 },
    { type: "h2", label: "Heading 2", icon: Heading2 },
    { type: "h3", label: "Heading 3", icon: Heading3 }
  ]

  const currentBlock =
    blockTypes.find((b) => b.type === blockType) || blockTypes[0]
  const Icon = currentBlock.icon

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1 h-7 px-2 text-xs rounded-md",
            "border border-slate-200 bg-white",
            "hover:bg-slate-50"
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{currentBlock.label}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-40 p-1" align="start">
        {blockTypes.map(({ type, label, icon: ItemIcon }) => (
          <button
            key={type}
            type="button"
            onClick={() => formatBlock(type)}
            className={cn(
              "flex items-center gap-2 w-full px-2 py-1.5 text-sm rounded-md",
              "hover:bg-slate-100",
              blockType === type && "bg-slate-100"
            )}
          >
            <ItemIcon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

// Apply style to selection
function applyStyleToSelection(
  editor: LexicalEditor,
  style: string,
  value: string
) {
  editor.update(() => {
    const selection = $getSelection()
    if ($isRangeSelection(selection)) {
      selection.getNodes().forEach((node) => {
        if ($isTextNode(node)) {
          node.setStyle(`${style}: ${value}`)
        }
      })
    }
  })
}

// Toolbar Component
function Toolbar() {
  const [editor] = useLexicalComposerContext()
  const [isBold, setIsBold] = React.useState(false)
  const [isItalic, setIsItalic] = React.useState(false)
  const [isUnderline, setIsUnderline] = React.useState(false)
  const [isStrikethrough, setIsStrikethrough] = React.useState(false)
  const [isSuperscript, setIsSuperscript] = React.useState(false)
  const [isSubscript, setIsSubscript] = React.useState(false)
  const [isLink, setIsLink] = React.useState(false)
  const [fontFamily, setFontFamily] = React.useState("")
  const [fontSize, setFontSize] = React.useState("16px")
  const [textColor, setTextColor] = React.useState("#000000")
  const [bgColor, setBgColor] = React.useState("transparent")

  const updateToolbar = React.useCallback(() => {
    const selection = $getSelection()
    if ($isRangeSelection(selection)) {
      setIsBold(selection.hasFormat("bold"))
      setIsItalic(selection.hasFormat("italic"))
      setIsUnderline(selection.hasFormat("underline"))
      setIsStrikethrough(selection.hasFormat("strikethrough"))
      setIsSuperscript(selection.hasFormat("superscript"))
      setIsSubscript(selection.hasFormat("subscript"))

      // Check for link
      const node = selection.anchor.getNode()
      const parent = node.getParent()
      setIsLink($isLinkNode(parent) || $isLinkNode(node))
    }
  }, [])

  React.useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        updateToolbar()
      })
    })
  }, [editor, updateToolbar])

  const handleFontFamilyChange = (value: string) => {
    setFontFamily(value)
    if (value) {
      applyStyleToSelection(editor, "font-family", value)
    }
  }

  const handleFontSizeChange = (value: string) => {
    setFontSize(value)
    applyStyleToSelection(editor, "font-size", value)
  }

  const handleTextColorChange = (color: string) => {
    setTextColor(color)
    applyStyleToSelection(editor, "color", color)
  }

  const handleBgColorChange = (color: string) => {
    setBgColor(color)
    if (color === "transparent") {
      applyStyleToSelection(editor, "background-color", "transparent")
    } else {
      applyStyleToSelection(editor, "background-color", color)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-2 py-1.5 bg-slate-50/50">
      {/* Undo/Redo */}
      {/* <ToolbarButton
        title="Undo"
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
      >
        <Undo className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Redo"
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
      >
        <Redo className="h-4 w-4" />
      </ToolbarButton> */}

      {/* <ToolbarDivider /> */}

      {/* Block Type */}
      {/* <BlockTypeSelector editor={editor} /> */}

      {/* <ToolbarDivider /> */}

      {/* Font Family */}
      {/* <ToolbarSelect
        value={fontFamily}
        options={FONT_FAMILIES}
        onChange={handleFontFamilyChange}
        title="Font Family"
        className="w-24"
      /> */}

      {/* Font Size */}
      {/* <ToolbarSelect
        value={fontSize}
        options={FONT_SIZES}
        onChange={handleFontSizeChange}
        title="Font Size"
        className="w-16"
      /> */}

      {/* <ToolbarDivider /> */}

      {/* Text Formatting */}
      <ToolbarButton
        title="Bold (Ctrl+B)"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
        isActive={isBold}
      >
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Italic (Ctrl+I)"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")}
        isActive={isItalic}
      >
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Underline (Ctrl+U)"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "underline")}
        isActive={isUnderline}
      >
        <Underline className="h-4 w-4" />
      </ToolbarButton>
      {/* <ToolbarButton
        title="Strikethrough"
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "strikethrough")
        }
        isActive={isStrikethrough}
      >
        <Strikethrough className="h-4 w-4" />
      </ToolbarButton> */}

      <ToolbarDivider />

      {/* Superscript/Subscript */}
      {/* <ToolbarButton
        title="Superscript (x²)"
        onClick={() =>
          editor.dispatchCommand(FORMAT_TEXT_COMMAND, "superscript")
        }
        isActive={isSuperscript}
      >
        <Superscript className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Subscript (x₂)"
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "subscript")}
        isActive={isSubscript}
      >
        <Subscript className="h-4 w-4" />
      </ToolbarButton> */}

      {/* <ToolbarDivider /> */}

      {/* Colors */}
      {/* <ColorPicker
        colors={TEXT_COLORS}
        selectedColor={textColor}
        onSelect={handleTextColorChange}
        trigger={
          <button
            type="button"
            title="Text Color"
            className="p-1.5 rounded-md hover:bg-slate-100 flex items-center gap-0.5"
          >
            <Type className="h-4 w-4" />
            <div
              className="w-4 h-1 rounded-sm"
              style={{ backgroundColor: textColor }}
            />
          </button>
        }
      /> */}

      {/* <ColorPicker
        colors={BG_COLORS}
        selectedColor={bgColor}
        onSelect={handleBgColorChange}
        trigger={
          <button
            type="button"
            title="Background Color"
            className="p-1.5 rounded-md hover:bg-slate-100 flex items-center gap-0.5"
          >
            <Palette className="h-4 w-4" />
            <div
              className="w-4 h-1 rounded-sm border border-slate-300"
              style={{
                backgroundColor: bgColor === "transparent" ? "white" : bgColor
              }}
            />
          </button>
        }
      /> */}

      {/* <ToolbarDivider /> */}

      {/* Link */}
      {/* <LinkEditor editor={editor} isLink={isLink} /> */}

      {/* <ToolbarDivider /> */}

      {/* Lists */}
      <ToolbarButton
        title="Bullet List"
        onClick={() =>
          editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined)
        }
      >
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        title="Numbered List"
        onClick={() =>
          editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined)
        }
      >
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
    </div>
  )
}

// Editor nodes configuration
const nodes = [
  HeadingNode,
  QuoteNode,
  ListNode,
  ListItemNode,
  ParagraphNode,
  TextNode,
  LinkNode,
  AutoLinkNode
]

// Plugin to set initial content from plain text
function InitialContentPlugin({ initialText }: { initialText?: string }) {
  const [editor] = useLexicalComposerContext()
  const initialized = React.useRef(false)

  React.useEffect(() => {
    if (initialText && !initialized.current) {
      initialized.current = true
      editor.update(() => {
        const root = $getRoot()
        root.clear()
        const paragraph = $createParagraphNode()
        paragraph.append($createTextNode(initialText))
        root.append(paragraph)
      })
    }
  }, [editor, initialText])

  return null
}

// Plugin to set initial content from HTML
function InitialHtmlPlugin({ initialHtml }: { initialHtml?: string }) {
  const [editor] = useLexicalComposerContext()
  const initialized = React.useRef(false)

  React.useEffect(() => {
    if (initialHtml && !initialized.current) {
      initialized.current = true

      // Use setEditorState with HTML parsing that preserves styles
      editor.update(() => {
        const root = $getRoot()
        root.clear()

        const parser = new DOMParser()
        const dom = parser.parseFromString(initialHtml, "text/html")
        const nodes = $generateNodesFromDOM(editor, dom)

        nodes.forEach((node) => {
          root.append(node)
        })
      })

      // After initial parse, apply styles from original HTML
      setTimeout(() => {
        editor.update(() => {
          const parser = new DOMParser()
          const dom = parser.parseFromString(initialHtml, "text/html")

          // Walk through all text nodes and apply their styles
          const walkAndApplyStyles = (element: Element, lexicalRoot: any) => {
            const spans = element.querySelectorAll("span[style]")
            spans.forEach((span) => {
              const style = span.getAttribute("style")
              const text = span.textContent
              if (style && text) {
                // Find matching text node in Lexical and apply style
                const allTextNodes: TextNode[] = []
                const collectTextNodes = (node: any) => {
                  if ($isTextNode(node)) {
                    allTextNodes.push(node)
                  }
                  const children = node.getChildren?.() || []
                  children.forEach(collectTextNodes)
                }
                collectTextNodes($getRoot())

                allTextNodes.forEach((textNode) => {
                  if (textNode.getTextContent() === text) {
                    // Convert CSS style string to Lexical format
                    textNode.setStyle(style.replace(/&amp;/g, "&"))
                  }
                })
              }
            })
          }

          walkAndApplyStyles(dom.body, $getRoot())
        })
      }, 0)
    }
  }, [editor, initialHtml])

  return null
}

// Plugin to handle HTML change
function HtmlChangePlugin({
  onHtmlChange
}: {
  onHtmlChange?: (html: string) => void
}) {
  const [editor] = useLexicalComposerContext()

  React.useEffect(() => {
    if (!onHtmlChange) return

    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        const html = $generateHtmlFromNodes(editor)
        onHtmlChange(html)
      })
    })
  }, [editor, onHtmlChange])

  return null
}

// Placeholder component
function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute top-3 left-4 text-slate-400 text-sm sm:text-base select-none">
      {children}
    </div>
  )
}

// URL validation for links
function validateUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// Main Rich Text Editor Component
export interface RichTextEditorProps {
  /** Plain text value (for simple text initialization) */
  value?: string
  /** Called with plain text content on change */
  onChange?: (value: string) => void
  /** Called with HTML content on change */
  onHtmlChange?: (html: string) => void
  /** Called with serialized Lexical state on change */
  onSerializedChange?: (state: SerializedEditorState) => void
  /** Initialize from serialized Lexical state */
  editorState?: SerializedEditorState
  /** Initialize from HTML content */
  initialHtml?: string
  placeholder?: string
  className?: string
  editorClassName?: string
  disabled?: boolean
  dir?: "ltr" | "rtl"
}

export function RichTextEditor({
  value,
  onChange,
  onHtmlChange,
  onSerializedChange,
  editorState,
  initialHtml,
  placeholder = "Start typing...",
  className,
  editorClassName,
  disabled = false,
  dir = "ltr"
}: RichTextEditorProps) {
  const editorConfig: InitialConfigType = {
    namespace: "RichTextEditor",
    theme: editorTheme,
    nodes,
    editable: !disabled,
    onError: (error: Error) => {
      console.error("Editor error:", error)
    },
    ...(editorState ? { editorState: JSON.stringify(editorState) } : {})
  }

  const handleChange = (state: EditorState) => {
    state.read(() => {
      const root = $getRoot()
      const text = root.getTextContent()
      onChange?.(text)
    })
    onSerializedChange?.(state.toJSON())
  }

  return (
    <div
      dir={dir}
      className={cn(
        "rounded-xl border border-black/[0.08] bg-white overflow-hidden",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        "focus-within:border-[var(--primary)]/30 focus-within:ring-2 focus-within:ring-[var(--primary)]/20",
        "transition-all",
        disabled && "opacity-60 cursor-not-allowed",
        className
      )}
    >
      <LexicalComposer initialConfig={editorConfig}>
        <Toolbar />
        <div className="relative">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className={cn(
                  "min-h-[120px] px-4 py-3 text-sm sm:text-base",
                  "outline-none",
                  "prose prose-sm max-w-none",
                  editorClassName
                )}
                aria-placeholder={placeholder}
                placeholder={<Placeholder>{placeholder}</Placeholder>}
              />
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
        <HistoryPlugin />
        <ListPlugin />
        <LinkPlugin validateUrl={validateUrl} />
        <OnChangePlugin ignoreSelectionChange={true} onChange={handleChange} />
        <HtmlChangePlugin onHtmlChange={onHtmlChange} />
        {value && !editorState && !initialHtml && (
          <InitialContentPlugin initialText={value} />
        )}
        {initialHtml && !editorState && (
          <InitialHtmlPlugin initialHtml={initialHtml} />
        )}
      </LexicalComposer>
    </div>
  )
}

export default RichTextEditor
