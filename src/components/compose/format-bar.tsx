"use client";

import { type Editor, useEditorState } from "@tiptap/react";
import { ToolButton } from "./tool-button";
import { ToolMenu } from "./tool-menu";

const FONTS = [
  { label: "Sans Serif", value: "" },
  { label: "Serif", value: "Georgia, serif" },
  { label: "Mono", value: "monospace" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
];
const SIZES = [
  { label: "Nhỏ", value: "12px" },
  { label: "Thường", value: "" },
  { label: "Lớn", value: "20px" },
  { label: "Rất lớn", value: "30px" },
];
const COLORS = [
  { label: "Đen", value: "#000000" },
  { label: "Xám", value: "#666666" },
  { label: "Đỏ", value: "#cc0000" },
  { label: "Cam", value: "#b45f06" },
  { label: "Vàng", value: "#bf9000" },
  { label: "Xanh lá", value: "#38761d" },
  { label: "Xanh ngọc", value: "#134f5c" },
  { label: "Xanh dương", value: "#0b5394" },
  { label: "Tím", value: "#674ea7" },
  { label: "Hồng", value: "#a64d79" },
];
const ALIGNMENTS = [
  { label: "Căn trái", value: "left", icon: "M4 6h16M4 10h10M4 14h16M4 18h10" },
  {
    label: "Căn giữa",
    value: "center",
    icon: "M4 6h16M7 10h10M4 14h16M7 18h10",
  },
  {
    label: "Căn phải",
    value: "right",
    icon: "M4 6h16M10 10h10M4 14h16M10 18h10",
  },
];

const selectClass =
  "h-9 rounded-md bg-transparent px-1 text-[13px] hover:bg-mint-soft";

export function FormatBar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const style = current.getAttributes("textStyle");
      return {
        canUndo: current.can().undo(),
        canRedo: current.can().redo(),
        font: String(style.fontFamily ?? ""),
        size: String(style.fontSize ?? ""),
        color: String(style.color ?? ""),
        bold: current.isActive("bold"),
        italic: current.isActive("italic"),
        underline: current.isActive("underline"),
        strike: current.isActive("strike"),
        ordered: current.isActive("orderedList"),
        bullet: current.isActive("bulletList"),
        quote: current.isActive("blockquote"),
        align:
          ALIGNMENTS.find(({ value }) => current.isActive({ textAlign: value }))
            ?.value ?? "left",
      };
    },
  });
  const focus = () => editor.chain().focus();
  const alignment = ALIGNMENTS.find(({ value }) => value === state.align);

  return (
    <div
      role="group"
      aria-label="Định dạng chữ"
      className="mx-4 flex flex-none flex-wrap items-center rounded-lg border border-line bg-white p-1 shadow-md desk:[&_button]:size-8"
    >
      <ToolButton
        label="Hoàn tác"
        icon="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"
        disabled={!state.canUndo}
        onClick={() => focus().undo().run()}
      />
      <ToolButton
        label="Làm lại"
        icon="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"
        disabled={!state.canRedo}
        onClick={() => focus().redo().run()}
      />
      <select
        aria-label="Phông chữ"
        value={state.font}
        onChange={({ target }) =>
          target.value
            ? focus().setFontFamily(target.value).run()
            : focus().unsetFontFamily().run()
        }
        className={selectClass}
      >
        {FONTS.map(({ label, value }) => (
          <option key={label} value={value}>
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label="Cỡ chữ"
        value={state.size}
        onChange={({ target }) =>
          target.value
            ? focus().setFontSize(target.value).run()
            : focus().unsetFontSize().run()
        }
        className={selectClass}
      >
        {SIZES.map(({ label, value }) => (
          <option key={label} value={value}>
            {label}
          </option>
        ))}
      </select>
      <ToolButton
        label="Đậm"
        pressed={state.bold}
        onClick={() => focus().toggleBold().run()}
      >
        <b>B</b>
      </ToolButton>
      <ToolButton
        label="Nghiêng"
        pressed={state.italic}
        onClick={() => focus().toggleItalic().run()}
      >
        <i className="font-serif">I</i>
      </ToolButton>
      <ToolButton
        label="Gạch chân"
        pressed={state.underline}
        onClick={() => focus().toggleUnderline().run()}
      >
        <u>U</u>
      </ToolButton>
      <ToolMenu
        label="Màu chữ"
        icon="M6 16l6-12 6 12M8.5 12h7M4 20.5h16"
        pressed={Boolean(state.color)}
        width={198}
      >
        {(close) => (
          <div className="grid grid-cols-5 gap-1">
            {COLORS.map(({ label, value }) => (
              <button
                key={value}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={state.color === value}
                onClick={() => {
                  close();
                  focus().setColor(value).run();
                }}
                style={{ backgroundColor: value }}
                className="size-8 rounded-md border-2 border-white aria-pressed:outline-2 aria-pressed:outline-brand"
              />
            ))}
          </div>
        )}
      </ToolMenu>
      <ToolMenu label="Căn lề" icon={alignment?.icon ?? ""} width={126}>
        {(close) => (
          <div className="flex">
            {ALIGNMENTS.map(({ label, value, icon }) => (
              <ToolButton
                key={value}
                label={label}
                icon={icon}
                pressed={state.align === value}
                onClick={() => {
                  close();
                  focus().setTextAlign(value).run();
                }}
              />
            ))}
          </div>
        )}
      </ToolMenu>
      <ToolButton
        label="Danh sách đánh số"
        icon="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14.5c0-1.5 2.5-1.5 2.5 0S4 17 4 18.5h2.5"
        pressed={state.ordered}
        onClick={() => focus().toggleOrderedList().run()}
      />
      <ToolButton
        label="Danh sách"
        icon="M10 6h10M10 12h10M10 18h10M5 6h.01M5 12h.01M5 18h.01"
        pressed={state.bullet}
        onClick={() => focus().toggleBulletList().run()}
      />
      <ToolButton
        label="Trích dẫn"
        icon="M5 5v14M10 7h10M10 12h10M10 17h6"
        pressed={state.quote}
        onClick={() => focus().toggleBlockquote().run()}
      />
      <ToolButton
        label="Gạch ngang"
        pressed={state.strike}
        onClick={() => focus().toggleStrike().run()}
      >
        <s>S</s>
      </ToolButton>
      <ToolButton
        label="Xóa định dạng"
        icon="M6 5h12M12 5l-2 14M4 4l16 16"
        onClick={() =>
          focus().unsetAllMarks().clearNodes().unsetTextAlign().run()
        }
      />
    </div>
  );
}
