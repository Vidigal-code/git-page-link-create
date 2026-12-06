import test from 'node:test';
import assert from 'node:assert/strict';
import { isRichTextEmpty, normalizeRichTextHtml, plainTextToRichTextHtml, richTextToPlainText, sanitizeRichTextHtml } from '../src/shared/lib/richText/sanitize';

test('editor markup with inline styles, headings, lists and marks is preserved', () => {
    const html = '<h2 style="text-align: center">Title</h2>'
        + '<p><span style="color: rgb(255, 0, 0); font-family: Georgia, Times New Roman, serif; font-size: 20px">'
        + '<strong><em><u><s>text</s></u></em></strong></span> <mark style="background-color: #ffff00">hi</mark></p>'
        + '<ul><li><p>one</p></li></ul><ol><li><p>two</p></li></ol><p>line<br />break</p>';
    const normalized = '<h2 style="text-align:center">Title</h2>'
        + '<p><span style="color:rgb(255, 0, 0);font-family:Georgia, Times New Roman, serif;font-size:20px">'
        + '<strong><em><u><s>text</s></u></em></strong></span> <mark style="background-color:#ffff00">hi</mark></p>'
        + '<ul><li><p>one</p></li></ul><ol><li><p>two</p></li></ol><p>line<br />break</p>';

    assert.equal(sanitizeRichTextHtml(html), normalized);
    assert.equal(sanitizeRichTextHtml(normalized), normalized);
});

test('scripts, links, event handlers and foreign attributes are removed', () => {
    const html = '<p onclick="steal()">safe<script>alert(1)</script></p>'
        + '<a href="javascript:alert(1)">link</a><img src="x" onerror="boom"><iframe src="https://evil"></iframe>'
        + '<mark data-color="#ffff00" style="background-color: rgb(255, 255, 0); color: inherit;">hi</mark>';

    assert.equal(sanitizeRichTextHtml(html), '<p>safe</p>link<mark style="background-color:rgb(255, 255, 0)">hi</mark>');
});

test('only the supported style declarations with safe values survive', () => {
    const html = '<p style="text-align: center; position: fixed; width: 100vw">a</p>'
        + '<span style="color: url(https://evil); font-size: 2000px; font-family: Arial; background-color: #abc">b</span>'
        + '<span style="font-size: 18px; color: #12345678">c</span>';

    assert.equal(sanitizeRichTextHtml(html), '<p style="text-align:center">a</p>'
        + '<span style="font-family:Arial;background-color:#abc">b</span>'
        + '<span style="font-size:18px;color:#12345678">c</span>');
});

test('empty input and trailing empty paragraphs produce no markup', () => {
    assert.equal(sanitizeRichTextHtml(''), '');
    assert.equal(sanitizeRichTextHtml('<p>text</p><p></p><p></p>'), '<p>text</p>');
    assert.equal(sanitizeRichTextHtml('<p></p>'), '');
});

test('emptiness ignores tags and whitespace-only content', () => {
    assert.equal(isRichTextEmpty(''), true);
    assert.equal(isRichTextEmpty('<p></p><ul><li><p> </p></li></ul>'), true);
    assert.equal(isRichTextEmpty('<p>&nbsp;</p>'), true);
    assert.equal(isRichTextEmpty('<p>a</p>'), false);
});

test('plain text keeps the readable words, separates blocks and decodes escaped characters', () => {
    assert.equal(richTextToPlainText('<h2>Title</h2><p>one&nbsp;<strong>two</strong></p><ul><li><p>R&amp;D &lt;3 &quot;x&quot; &gt;</p></li></ul>'), 'Title one two R&D <3 "x" >');
    assert.equal(richTextToPlainText('&amp;lt;'), '&lt;');
    assert.equal(richTextToPlainText(''), '');
});

test('normalizing returns sanitized markup or nothing when no text remains', () => {
    assert.equal(normalizeRichTextHtml('<p>ok<script>alert(1)</script></p><p></p>'), '<p>ok</p>');
    assert.equal(normalizeRichTextHtml('<p>&nbsp;</p><p><br /></p>'), '');
    assert.equal(normalizeRichTextHtml(''), '');
});

test('plain text becomes one escaped paragraph with its line breaks', () => {
    assert.equal(plainTextToRichTextHtml('a <b> & c\r\nnext\nlast'), '<p>a &lt;b&gt; &amp; c<br />next<br />last</p>');
    assert.equal(plainTextToRichTextHtml(''), '<p></p>');
});
