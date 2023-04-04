const extension = globalThis.browser ?? globalThis.chrome;
const copyHosts = new WeakMap();

function addCopyButton(pre) {
    if (copyHosts.get(pre)?.parentNode === pre) {
        return;
    }

    if (!pre.querySelector("code")) {
        return;
    }

    const host = document.createElement("span");
    host.style.display = "block";
    host.style.position = "relative";
    const shadow = host.attachShadow({ mode: "open" });

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = extension.runtime.getURL("contentscript.css");
    shadow.append(stylesheet);

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = extension.i18n.getMessage("copy");
    button.setAttribute("aria-live", "polite");
    shadow.append(button);
    copyHosts.set(pre, host);
    pre.prepend(host);

    let resetTimer;
    button.addEventListener("click", async () => {
        clearTimeout(resetTimer);
        button.disabled = true;
        try {
            const code = pre.querySelector("code");
            if (!code) {
                throw new Error("Code block was removed");
            }
            await navigator.clipboard.writeText(code.textContent);
            button.textContent = extension.i18n.getMessage("copied");
        } catch {
            button.textContent = extension.i18n.getMessage("copyFailed");
        } finally {
            button.disabled = false;
            resetTimer = setTimeout(() => {
                button.textContent = extension.i18n.getMessage("copy");
            }, 1500);
        }
    });
}

document.querySelectorAll("pre").forEach(addCopyButton);

const observer = new MutationObserver(records => {
    for (const { addedNodes } of records) {
        for (const node of addedNodes) {
            if (!(node instanceof Element)) {
                continue;
            }
            const enclosingPre = node.closest("pre");
            if (enclosingPre) {
                addCopyButton(enclosingPre);
            } else {
                node.querySelectorAll("pre").forEach(addCopyButton);
            }
        }
    }
});
observer.observe(document.body, { childList: true, subtree: true });
