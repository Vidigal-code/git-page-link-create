import { expect, test } from '@playwright/test';
import { gzipSync } from 'node:zlib';
import JSZip from 'jszip';

const WORD_NAMESPACE = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const RELATIONSHIP_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006/relationships';
const OFFICE_RELATIONSHIP_NAMESPACE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

async function createDocxPayload(): Promise<string> {
    const archive = new JSZip();
    archive.file('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    archive.file('_rels/.rels', `<Relationships xmlns="${RELATIONSHIP_NAMESPACE}"><Relationship Id="document" Type="${OFFICE_RELATIONSHIP_NAMESPACE}/officeDocument" Target="word/document.xml"/></Relationships>`);
    archive.file('word/styles.xml', `<w:styles xmlns:w="${WORD_NAMESPACE}"><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style></w:styles>`);
    archive.file('word/_rels/document.xml.rels', `<Relationships xmlns="${RELATIONSHIP_NAMESPACE}"><Relationship Id="safe" Type="${OFFICE_RELATIONSHIP_NAMESPACE}/hyperlink" Target="https://example.com/document" TargetMode="External"/><Relationship Id="unsafe" Type="${OFFICE_RELATIONSHIP_NAMESPACE}/hyperlink" Target="javascript:window.docxExecuted=true" TargetMode="External"/></Relationships>`);
    archive.file('word/document.xml', `<w:document xmlns:w="${WORD_NAMESPACE}" xmlns:r="${OFFICE_RELATIONSHIP_NAMESPACE}"><w:body><w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Readable DOCX</w:t></w:r></w:p><w:p><w:hyperlink r:id="safe"><w:r><w:t>Safe destination</w:t></w:r></w:hyperlink><w:hyperlink r:id="unsafe"><w:r><w:t>Unsafe destination</w:t></w:r></w:hyperlink></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>&lt;script&gt; &amp; cell</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>`);
    archive.file('word/header1.xml', `<w:hdr xmlns:w="${WORD_NAMESPACE}"><w:p><w:r><w:t>&lt;img src=x onerror=alert(1)&gt; &amp; literal</w:t></w:r></w:p></w:hdr>`);
    const bytes = await archive.generateAsync({ type: 'nodebuffer' });
    return `docx-${gzipSync(bytes).toString('base64url')}`;
}

test('DOCX rendering preserves headings, tables and escaped supplemental text without executable links', async ({ page }) => {
    await page.goto(`render/office/#d=${await createDocxPayload()}`);

    await expect(page.getByRole('heading', { name: 'Readable DOCX', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: '<script> & cell', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Safe destination', exact: true })).toHaveAttribute('href', 'https://example.com/document');
    await expect(page.getByText('Unsafe destination', { exact: true })).not.toHaveAttribute('href');
    await expect(page.getByRole('heading', { name: 'Headers', exact: true })).toBeVisible();
    await expect(page.getByText('<img src=x onerror=alert(1)> & literal', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Footers', exact: true })).toHaveCount(0);
    await expect(page.locator('[onerror], a[href^="javascript:"]')).toHaveCount(0);
});
