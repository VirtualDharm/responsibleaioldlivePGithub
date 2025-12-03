

export const DISCLAIMER_TEXT = `

---
### Important Disclaimers

**Beta & Privacy Notice:** This is a beta version of the Responsible AI Suite. To protect your privacy and intellectual property, this application does not save or store any of your chat conversations, code submitted for analysis, or code generation requests.

**AI-Generated Content:** This content is AI-generated and may contain inaccuracies or errors. The information provided is for guidance purposes only and is not a substitute for professional advice. Please independently verify all critical information before use. Your use of this tool constitutes acceptance of these terms.
`;

export const stripMarkdown = (markdown: string): string => {
    if (!markdown) return '';
    let text = markdown;

    // Remove Headers (### Title -> Title)
    text = text.replace(/^#{1,6}\s+(.*)$/gm, '$1');

    // Remove Bold (**text** -> text)
    text = text.replace(/\*\*(.*?)\*\*/g, '$1');

    // Remove Italic (*text* -> text)
    text = text.replace(/\*(.*?)\*/g, '$1');

    // Remove Links ([text](url) -> text (url))
    text = text.replace(/\[(.*?)\]\((.*?)\)/g, '$1 ($2)');

    // Remove Inline Code (`text` -> text)
    text = text.replace(/`(.*?)`/g, '$1');

    // Remove Block Code fences (```language ... ``` -> ...)
    // We try to keep the code content but remove the fences
    text = text.replace(/```[\w-]*\n([\s\S]*?)\n```/g, '$1');
    text = text.replace(/```([\s\S]*?)```/g, '$1');

    // Remove Blockquotes (> text -> text)
    text = text.replace(/^>\s+(.*)$/gm, '$1');

    // Remove Horizontal Rules (---)
    text = text.replace(/^---$/gm, '----------------------------------------');

    // Normalize List Items (* item -> - item) to remove asterisks
    text = text.replace(/^\s*\*\s+/gm, '- ');

    return text.trim();
};

export const handleDownload = (content: string, filename: string) => {
    if (!content) return;
    const contentToExport = content + DISCLAIMER_TEXT;
    const blob = new Blob([contentToExport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const handleDownloadText = (content: string, filename: string) => {
    if (!content) return;
    // Strip markdown from content and disclaimer
    const cleanContent = stripMarkdown(content);
    const cleanDisclaimer = stripMarkdown(DISCLAIMER_TEXT);
    const contentToExport = cleanContent + "\n" + cleanDisclaimer;
    
    const blob = new Blob([contentToExport], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};