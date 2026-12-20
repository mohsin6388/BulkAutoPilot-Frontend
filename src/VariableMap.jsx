/** Maps each {{n}} of a template to contact data. value shape: [{index, source: name|phone|field|static, value?, fallback?}] */
export default function VariableMap({ template, value, onChange }) {
  const bodyN = template?.variableCount || 0;
  const headN = template?.headerVariableCount || 0;
  const indexes = [...Array.from({ length: bodyN }, (_, i) => i + 1), ...(headN ? [101] : [])];
  if (!indexes.length) return <div className="muted small">This template has no variables, nothing to map.</div>;
  const get = (i) => value.find((v) => v.index === i) || { index: i, source: i === 1 ? "name" : "static", value: "", fallback: "" };
  const put = (i, patch) => {
    const cur = get(i);
    const next = { ...cur, ...patch };
    if (next.source === "name" || next.source === "phone") delete next.value;
    onChange([...value.filter((v) => v.index !== i), next].sort((a, b) => a.index - b.index));
  };
  return (
    <div>
      {indexes.map((i) => {
        const v = get(i);
        return (
          <div key={i} className="varrow">
            <b>{i === 101 ? "Header" : `{{${i}}}`}</b>
            <select value={v.source} onChange={(e) => put(i, { source: e.target.value })}>
              <option value="name">Contact name</option><option value="phone">Phone number</option><option value="field">Custom field</option><option value="static">Fixed text</option>
            </select>
            {v.source === "field" || v.source === "static"
              ? <input value={v.value || ""} placeholder={v.source === "field" ? "field name, e.g. city" : "text, e.g. SAVE20"} onChange={(e) => put(i, { value: e.target.value })} />
              : <span className="muted small">filled automatically</span>}
            {v.source !== "static"
              ? <input value={v.fallback || ""} placeholder="If empty use... (e.g. there)" onChange={(e) => put(i, { fallback: e.target.value })} />
              : <span />}
          </div>
        );
      })}
      <div className="muted small">Contacts with an empty value and no fallback are skipped instead of receiving a broken message.</div>
    </div>
  );
}

/** keep map entries aligned to the template, apply defaults for missing indexes */
export function normalizeMap(template, value) {
  const bodyN = template?.variableCount || 0;
  const headN = template?.headerVariableCount || 0;
  const idx = [...Array.from({ length: bodyN }, (_, i) => i + 1), ...(headN ? [101] : [])];
  return idx.map((i) => {
    const v = (value || []).find((x) => x.index === i) || { index: i, source: i === 1 || i === 101 ? "name" : "static", value: "" };
    const o = { index: i, source: v.source };
    if ((v.source === "field" || v.source === "static") && v.value) o.value = v.value;
    if (v.fallback) o.fallback = v.fallback;
    return o;
  });
}
