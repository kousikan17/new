import { useEffect } from "react";

// Ensures admin routes are never indexed by search engines, even though they
// are also unlinked from every public page.
export default function NoIndex() {
  useEffect(() => {
    let tag = document.querySelector('meta[name="robots"]');
    const created = !tag;
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "robots");
      document.head.appendChild(tag);
    }
    const previous = tag.getAttribute("content");
    tag.setAttribute("content", "noindex, nofollow");

    return () => {
      if (created) {
        tag.remove();
      } else if (previous) {
        tag.setAttribute("content", previous);
      }
    };
  }, []);

  return null;
}
