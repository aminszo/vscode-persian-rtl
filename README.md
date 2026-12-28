# Persian RTL for Markdown Preview

VS Code's Markdown preview takes each line's direction from its first letter, so a Persian line that starts with an
English word is laid out left-to-right. This looks at the whole line instead: any Persian letter makes it RTL,
English-only lines and code stay LTR.

It covers the preview only. VS Code gives extensions no way to set the direction of a line in the text editor.

    python build.py
    code --install-extension persian-rtl-markdown-1.0.0.vsix --force

In a WSL window the preview runs inside WSL, so the extension has to be installed there as well.
