"use client";

import { type Editor, useEditorState } from "@tiptap/react";
import { type KeyboardEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { ToolMenu } from "./tool-menu";

const EMOJIS =
  "😀 😄 😁 😂 🤣 😊 😍 😘 😎 🤩 🤔 😅 😇 🙂 😉 😋 😢 😭 😡 😱 😴 🤗 🙄 😬 👍 👎 👏 🙌 🙏 💪 👌 ✌️ 🤝 👋 ❤️ 💔 🔥 ✨ 🎉 🎁 🎂 🌹 ⭐ ✅ ❌ ⚠️ ❓ 💯 📎 📌 📞 📧 📅 ⏰ 💰 🚀".split(
    " ",
  );

export function EmojiMenu({ editor }: { editor: Editor }) {
  return (
    <ToolMenu
      label="Chèn emoji"
      icon="M12 3a9 9 0 100 18 9 9 0 000-18M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.5v.5M15 9.5v.5"
      width={322}
    >
      {(close) => (
        <div className="grid grid-cols-8">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                close();
                editor.chain().focus().insertContent(emoji).run();
              }}
              className="size-9.5 rounded-md text-xl hover:bg-mint-soft"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </ToolMenu>
  );
}

export function LinkMenu({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => current.isActive("link"),
  });
  return (
    <ToolMenu
      label="Chèn link"
      icon="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"
      pressed={active}
      width={320}
    >
      {(close) =>
        active ? (
          <Button
            variant="soft"
            onClick={() => {
              close();
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
            }}
          >
            Bỏ link
          </Button>
        ) : (
          <LinkInput editor={editor} onDone={close} />
        )
      }
    </ToolMenu>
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
    onDone();
    setUrl("");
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
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key !== "Enter") return;
    // Enter must not send the email.
    event.preventDefault();
    apply();
  }

  return (
    <div className="flex gap-2">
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
        className={`min-w-0 flex-1 ${invalid ? "border-danger!" : ""}`}
      />
      <Button variant="soft" onClick={apply}>
        Chèn
      </Button>
    </div>
  );
}
