"use client";

import {
  type Editor,
  EditorContent,
  useEditor,
  useEditorState,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { type KeyboardEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";

type RichEditorProps = {
  labelId: string;
  initialHtml: string;
  /** The text is empty until something is added to the initial content. */
  onChange: (content: { html: string; text: string }) => void;
};

const extensions = [
  StarterKit.configure({
    heading: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
];

export function RichEditor({
  labelId,
  initialHtml,
  onChange,
}: RichEditorProps) {
  const initialText = useRef("");
  const editor = useEditor({
    extensions,
    content: initialHtml,
    // The server cannot render the editor.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        class: "rich-text min-h-72 px-3.5 py-3 outline-none",
      },
    },
    onCreate: ({ editor: current }) => {
      initialText.current = current.getText().trim();
      // A reply is written above the quoted email.
      if (initialHtml) current.commands.focus("start");
    },
    onUpdate: ({ editor: current }) => {
      const text = current.getText().trim();
      onChange({
        html: current.getHTML(),
        text: text === initialText.current ? "" : text,
      });
    },
  });

  return (
    <div className="rounded-lg border border-field focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      link: current.isActive("link"),
    }),
  });
  const focus = () => editor.chain().focus();
  const tools = [
    ["Đậm", active.bold, () => focus().toggleBold().run()],
    ["Nghiêng", active.italic, () => focus().toggleItalic().run()],
    ["Gạch chân", active.underline, () => focus().toggleUnderline().run()],
    ["Danh sách", active.bulletList, () => focus().toggleBulletList().run()],
    ["Đánh số", active.orderedList, () => focus().toggleOrderedList().run()],
    ["Trích dẫn", active.blockquote, () => focus().toggleBlockquote().run()],
    [
      active.link ? "Bỏ link" : "Link",
      active.link || linkOpen,
      () =>
        active.link
          ? focus().extendMarkRange("link").unsetLink().run()
          : setLinkOpen(!linkOpen),
    ],
  ] as const;

  return (
    <div className="border-b border-line">
      <div
        role="group"
        aria-label="Định dạng chữ"
        className="flex flex-wrap gap-1 p-1"
      >
        {tools.map(([label, pressed, onClick]) => (
          <button
            key={label}
            type="button"
            aria-pressed={pressed}
            // Keeps the cursor in the text while formatting.
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
            className={`min-h-9 rounded-md px-3 text-[13px] font-medium ${pressed ? "bg-mint text-brand" : "hover:bg-mint-soft"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {linkOpen && !active.link && (
        <LinkInput editor={editor} onDone={() => setLinkOpen(false)} />
      )}
    </div>
  );
}

function LinkInput({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const [url, setUrl] = useState("");
  const [invalid, setInvalid] = useState(false);

  function apply() {
    const typed = url.trim();
    const href = /^(https?:\/\/|mailto:)/i.test(typed)
      ? typed
      : `https://${typed}`;
    if (!typed || !URL.canParse(href)) {
      setInvalid(true);
      return;
    }
    const chain = editor.chain().focus();
    // Without a selection the address itself becomes the linked text.
    if (editor.state.selection.empty) {
      chain
        .insertContent({
          type: "text",
          text: typed,
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    } else {
      chain.setLink({ href }).run();
    }
    onDone();
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    // Enter must not submit the surrounding form.
    event.preventDefault();
    apply();
  }

  return (
    <div className="flex flex-wrap gap-2 px-2 pb-2">
      <TextInput
        autoFocus
        inputMode="url"
        aria-label="Địa chỉ link"
        aria-invalid={invalid}
        placeholder="https://tenmien.com"
        value={url}
        onChange={(event) => {
          setUrl(event.target.value);
          setInvalid(false);
        }}
        onKeyDown={handleKey}
        className={`flex-[1_1_220px] ${invalid ? "border-danger!" : ""}`}
      />
      <Button variant="soft" onClick={apply}>
        Chèn link
      </Button>
    </div>
  );
}
