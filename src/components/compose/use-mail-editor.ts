"use client";

import TextAlign from "@tiptap/extension-text-align";
import {
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from "@tiptap/extension-text-style";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";

const extensions = [
  StarterKit.configure({
    heading: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  TextStyle,
  Color,
  FontFamily,
  FontSize,
  TextAlign.configure({ types: ["paragraph"] }),
];

/** The text stays empty until something is added to the initial content. */
export function useMailEditor(initialHtml: string) {
  const [content, setContent] = useState({ html: initialHtml, text: "" });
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
        "aria-label": "Nội dung thư",
        class: "rich-text h-full px-4 py-3 outline-none",
      },
    },
    onCreate: ({ editor: current }) => {
      initialText.current = current.getText().trim();
      // A reply is written above the quoted email.
      if (initialHtml) current.commands.focus("start");
    },
    onUpdate: ({ editor: current }) => {
      const text = current.getText().trim();
      setContent({
        html: current.getHTML(),
        text: text === initialText.current ? "" : text,
      });
    },
  });
  return { editor, content };
}
