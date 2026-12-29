# CaratUI

Soft, precise components for wallets, mini apps and websites. Carat is a [shadcn](https://ui.shadcn.com) registry: the code is copied into your project and is yours to edit.

- Base components, wallet components with TON Connect, and whole pages to start from
- Light and dark, phones and wide screens, right to left
- Your choice of icons: Hugeicons, Lucide, Tabler, Phosphor or Remix Icon

## Get started

In a project made with `shadcn init --base radix`, add Carat to `components.json`:

```json
"iconLibrary": "hugeicons",
"registries": {
  "@carat": "https://sadeqi-ah.github.io/caratui/r/{name}.json"
}
```

Install the icon package, then the theme and your first component:

```bash
pnpm add @hugeicons/react @hugeicons/core-free-icons
pnpm dlx shadcn@latest add @carat/theme @carat/font-nunito-sans @carat/button
```

## Documentation

[sadeqi-ah.github.io/caratui](https://sadeqi-ah.github.io/caratui) has the full install guide, and a page with a live example, code and props for every component.

## Development

```bash
pnpm install
pnpm dev
```

- `src/registry/carat` holds the components and blocks.
- `src/examples` holds the example of each one.
- `registry.json` lists every item and the theme colors.
- `/showcase` shows every state of every component on one page.
- `pnpm build` writes the site and the registry to `out`. Set `NEXT_PUBLIC_SITE_URL` to the address it will have.

## License

[MIT](LICENSE). Carat is not made by TON or Telegram.
