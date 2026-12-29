# Carat

Soft, precise components for wallets, mini apps and websites. Carat is a [shadcn](https://ui.shadcn.com) registry: the code is copied into your project and is yours to edit.

- Base components, wallet components with TON Connect, and whole pages to start from
- Light and dark, phones and wide screens, right to left
- Your choice of icons: Hugeicons, Lucide, Tabler, Phosphor or Remix Icon

## Get started

The registry has no public address yet, so run it from this repository:

```bash
pnpm install
pnpm registry:build
pnpm dev
```

In a project made with `shadcn init --base radix`, add Carat to `components.json`:

```json
"iconLibrary": "hugeicons",
"registries": {
  "@carat": "http://localhost:3000/r/{name}.json"
}
```

Install the icon package, then the theme and your first component:

```bash
pnpm add @hugeicons/react @hugeicons/core-free-icons
pnpm dlx shadcn@latest add @carat/theme @carat/font-nunito-sans @carat/button
```

## Documentation

With the site running, open [localhost:3000](http://localhost:3000). It has the full install guide, and a page with a live example, code and props for every component.

## Development

- `src/registry/carat` holds the components and blocks.
- `src/examples` holds the example of each one.
- `registry.json` lists every item and the theme colors.
- `/showcase` shows every state of every component on one page.

## License

[MIT](LICENSE). Carat is not made by TON or Telegram.
