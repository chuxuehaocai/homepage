// Give the selected title a shared identity on both sides of a native navigation.
function sharePostTitle(event, otherUrl) {
  if (!event.viewTransition || !otherUrl) return;
  const otherPath = new URL(otherUrl).pathname;
  const path = location.pathname === "/blog/" ? otherPath : location.pathname;
  const title = [...document.querySelectorAll("[data-post-path]")]
    .find((element) => element.dataset.postPath === path);
  if (!title) return;

  title.classList.add("transition-title");
  event.viewTransition.finished.finally(() => title.classList.remove("transition-title"));
}

window.addEventListener("pageswap", (event) => sharePostTitle(event, event.activation?.entry.url));
window.addEventListener("pagereveal", (event) => sharePostTitle(event, window.navigation?.activation?.from?.url));
