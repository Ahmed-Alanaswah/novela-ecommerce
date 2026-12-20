import { useEffect } from "react";

/** Sets a descriptive document title (read out by the route announcer). */
const usePageTitle = (title: string | null | undefined) => {
  useEffect(() => {
    if (!title) return;
    document.title = `${title} · NOVELA`;
  }, [title]);
};

export default usePageTitle;
