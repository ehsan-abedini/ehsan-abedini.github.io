import JSZip from 'jszip';

// A deliberately small WordprocessingML writer. No HTML imports, remote
// relationships, macros, fonts, hidden study data or user-controlled markup.
const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const word = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const math = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const compatibility = 'http://schemas.openxmlformats.org/markup-compatibility/2006';
const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const escape = (s: string) => s.replace(/[\p{Cc}\p{Cs}\ufffe\uffff]/gu, ' ').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const colors = { ink: '183448', accent: '096558', muted: '465E72', amber: '854A15' };
type Style = 'Normal' | 'Title' | 'Heading1' | 'Heading2' | 'Note' | 'Alert' | 'Data' | 'Column';
const styleSpec: Record<Style, [number, string, boolean]> = {
  Normal: [22, colors.ink, false], Title: [38, colors.ink, true], Heading1: [29, colors.accent, true],
  Heading2: [24, colors.ink, true], Note: [19, colors.muted, false], Alert: [21, colors.amber, true],
  Data: [20, colors.ink, false], Column: [20, 'FFFFFF', true],
};
const styles = Object.entries(styleSpec).map(([id, [size, color, bold]]) => {
  const level = id === 'Heading1' ? 0 : id === 'Heading2' ? 1 : null;
  const cell = id === 'Data' || id === 'Column';
  const spacing = cell ? 'w:before="35" w:after="55" w:line="265"' : `w:before="${level === null ? 45 : 155}" w:after="75" w:line="292"`;
  return `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}>` +
    `<w:name w:val="${level === null ? id : `heading ${level + 1}`}"/><w:next w:val="Normal"/><w:qFormat/>` +
    `<w:pPr>${level === null ? '' : '<w:keepNext/>'}<w:widowControl/>` +
    `<w:spacing ${spacing} w:lineRule="auto"/>` +
    `${level === null ? '' : `<w:outlineLvl w:val="${level}"/>`}</w:pPr>` +
    `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Tahoma"/>${bold ? '<w:b/><w:bCs/>' : ''}` +
    `<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:lang w:val="en-US" w:bidi="fa-IR"/></w:rPr></w:style>`;
}).join('');
const rels = (pairs: string[][]) => declaration + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  pairs.map(([type, target]) => `<Relationship Id="${type}" Type="${rel}/${type}" Target="${target}"/>`).join('') + '</Relationships>';
const run = (text: string, rtl: boolean) => `<w:r>${rtl ? '<w:rPr><w:rtl/></w:rPr>' : ''}<w:t xml:space="preserve">${escape(text)}</w:t></w:r>`;
function paragraph(text: string, style: Style, rtl: boolean, keepNext = false, alignRight = false) {
  // Keep Latin identifiers and marked numeric comparisons in LTR runs. In a
  // bidi paragraph 'start' is the right edge; 'right' can be mirrored to left.
  const content = rtl ? text.split(/(\u200e[^\u200e]+\u200e|[A-Za-z0-9][A-Za-z0-9_./:=+-]*)/).map((s, i) => s && run(s, i % 2 === 0)).join('') : run(text, false);
  const alignment = rtl ? 'start' : alignRight ? 'right' : 'left';
  return `<w:p><w:pPr><w:pStyle w:val="${style}"/>${keepNext ? '<w:keepNext/>' : ''}${rtl ? '<w:bidi/>' : ''}<w:jc w:val="${alignment}"/></w:pPr>${content}</w:p>`;
}

export function wordDocument(fa: boolean) {
  const blocks: string[] = [];
  function text(value: string, style: Style = 'Normal', rtl = fa && /[\u0600-\u06ff]/.test(value), keepNext = false) {
    blocks.push(paragraph(value, style, rtl, keepNext));
  }
  function equation(formula: string) {
    // Word can edit the OMML. Readers without Office Math get the same
    // linear expression as selectable text, never a blank or a second copy.
    blocks.push('<w:p><w:pPr><w:keepNext/><w:shd w:val="clear" w:fill="EDF5F4"/><w:jc w:val="left"/></w:pPr>' +
      `<mc:AlternateContent><mc:Choice Requires="m"><m:oMath><m:r><m:t>${escape(formula)}</m:t></m:r></m:oMath></mc:Choice>` +
      `<mc:Fallback>${run(formula, false)}</mc:Fallback></mc:AlternateContent></w:p>`);
  }
  function table(header: string[], rows: (string | string[])[][], widths = [4600, 4840]) {
    const grid = widths.map(w => `<w:gridCol w:w="${w}"/>`).join('');
    const lines = [header, ...rows].map((row, i) => {
      const shade = !i ? colors.accent : i % 2 ? 'EDF5F4' : 'F5F8FA';
      const keepNext = i === 0 || (rows.length <= 4 && i < rows.length);
      const cells = row.map((cell, j) => {
        const lines = Array.isArray(cell) ? cell : [cell];
        const content = lines.map(line => paragraph(line, i ? 'Data' : 'Column', fa && /[\u0600-\u06ff]/.test(line), keepNext, fa)).join('');
        return `<w:tc><w:tcPr><w:tcW w:w="${widths[j]}" w:type="dxa"/><w:shd w:val="clear" w:fill="${shade}"/></w:tcPr>${content}</w:tc>`;
      }).join('');
      return `<w:tr><w:trPr><w:cantSplit/>${i ? '' : '<w:tblHeader/>'}</w:trPr>${cells}</w:tr>`;
    }).join('');
    blocks.push(`<w:tbl><w:tblPr>${fa ? '<w:bidiVisual/>' : ''}<w:tblW w:w="9440" w:type="dxa"/><w:tblLayout w:type="fixed"/>` +
      '<w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>' +
      `<w:tblGrid>${grid}</w:tblGrid>${lines}</w:tbl>`);
  }
  async function finish() {
    const zip = new JSZip();
    const types = [['document', 'document.main'], ['footer1', 'footer'], ['styles', 'styles']];
    zip.file('[Content_Types].xml', declaration + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      types.map(([file, type]) => `<Override PartName="/word/${file}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${type}+xml"/>`).join('') + '</Types>');
    zip.file('_rels/.rels', rels([['officeDocument', 'word/document.xml']]));
    zip.file('word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['footer', 'footer1.xml']]));
    zip.file('word/styles.xml', `${declaration}<w:styles xmlns:w="${word}">${styles}</w:styles>`);
    zip.file('word/footer1.xml', `${declaration}<w:ftr xmlns:w="${word}"><w:p><w:pPr><w:pStyle w:val="Note"/><w:jc w:val="center"/></w:pPr>` +
      `${run('Sample Sizer   /   PENDING_VALIDATION      •      ', false)}<w:fldSimple w:instr="PAGE"/></w:p></w:ftr>`);
    zip.file('word/document.xml', `${declaration}<w:document xmlns:w="${word}" xmlns:r="${rel}" xmlns:m="${math}" xmlns:mc="${compatibility}"><w:body>${blocks.join('')}` +
      '<w:sectPr><w:footerReference w:type="default" r:id="footer"/><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1100" w:right="1233" w:bottom="1250" w:left="1233" w:header="530" w:footer="550" w:gutter="0"/></w:sectPr></w:body></w:document>');
    return zip.generateAsync({ type: 'blob', mimeType: mime, compression: 'DEFLATE' });
  }
  return { text, equation, table, finish };
}
