import { basePath } from "@/lib/base-path"

const stills = new Map<string, Promise<string>>()

/** An example as it was built, without any of its code. */
function getStill(name: string) {
  let still = stills.get(name)
  if (!still) {
    still = fetch(`${basePath}/preview/${name}`)
      .then((response) => {
        if (!response.ok) throw new Error(`No preview of ${name}`)
        return response.text()
      })
      .then((html) => {
        const page = new DOMParser().parseFromString(html, "text/html")
        for (const element of page.querySelectorAll(
          "script, link[as=script], link[rel=modulepreload]"
        ))
          element.remove()
        // It would take the focus, and scroll the page to itself.
        for (const element of page.querySelectorAll("[autofocus]"))
          element.removeAttribute("autofocus")
        return `<!doctype html>${page.documentElement.outerHTML}`
      })
    // So the next one tries again.
    still.catch(() => stills.delete(name))
    stills.set(name, still)
  }
  return still
}

/** Hands over the still once its frame is near the screen. Returns how to stop. */
export function whenNear(
  frame: HTMLIFrameElement,
  name: string,
  show: (html: string) => void
) {
  let isCurrent = true
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      getStill(name).then(
        (html) => isCurrent && show(html),
        // The frame stays empty, as with a picture that is missing.
        () => {}
      )
    },
    { rootMargin: "600px" }
  )
  observer.observe(frame)
  return () => {
    isCurrent = false
    observer.disconnect()
  }
}
