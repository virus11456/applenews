/**
 * 產品名稱排版：括號內（例如「（M5 Pro／Max）」「(M5 Pro/Max)」）不在字中間斷行。
 * 只允許在括號前（<wbr>）、或「／」「 / 」之後（零寬空白）換行；每一段以 nowrap 包住。
 * 括號內不用 <wbr>：Chrome 在 nowrap 範圍內仍會在 <wbr> 換行。
 */
export function Name({ text }: { text: string }) {
  const zh = text.indexOf("（");
  const en = zh < 0 ? text.indexOf(" (") : -1;
  const i = zh >= 0 ? zh : en;
  if (i < 0) return <>{text}</>;
  const base = text.slice(0, i);
  const rest = zh >= 0 ? text.slice(i) : text.slice(i + 1);
  const sep = zh >= 0 ? "／" : " / ";
  const segs = rest.split(sep);
  return (
    <>
      {base}
      {zh < 0 && " "}
      <wbr />
      <span className="name-paren">
        {segs.map((s, k) => (
          <span key={k} className="nw">
            {s}
            {k < segs.length - 1 && `${sep}​`}
          </span>
        ))}
      </span>
    </>
  );
}
