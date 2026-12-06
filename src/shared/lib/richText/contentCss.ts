/**
 * Shared presentation for rich text content, used by the editor surface and by the generated
 * pages so what people see while editing matches the published result.
 */
export function buildRichTextContentCss(selector: string): string {
    const s = selector;
    return [
        `${s} p{margin:0 0 .55em}`,
        `${s} > :last-child{margin-bottom:0}`,
        `${s} h1,${s} h2,${s} h3{margin:.6em 0 .35em;line-height:1.2}`,
        `${s} > h1:first-child,${s} > h2:first-child,${s} > h3:first-child{margin-top:0}`,
        `${s} h1{font-size:1.6em}`,
        `${s} h2{font-size:1.35em}`,
        `${s} h3{font-size:1.15em}`,
        `${s} ul,${s} ol{margin:0 0 .55em;padding-left:1.4em}`,
        `${s} li p{margin:0}`,
        `${s} strong{font-weight:800}`,
        `${s} em{font-style:italic}`,
        `${s} u{text-decoration:underline}`,
        `${s} s{text-decoration:line-through}`,
        `${s} mark{color:inherit;padding:0 .1em;border-radius:2px}`,
    ].join('');
}
