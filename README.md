# Persian RTL Smart Direction

Write Persian and English in the same Obsidian note. Even when a sentence starts with an English name, the plugin reads the whole paragraph to choose its direction. English phrases, file paths and numbers keep their left-to-right order.

<p dir="rtl" lang="fa">اگر جمله را با یک واژهٔ انگلیسی شروع کنید، باز هم با نوشتن اولین کلمهٔ فارسی، جهت پاراگراف راست‌به‌چپ می‌شود. افزونه فقط نمایش متن را تغییر می‌دهد و هیچ نویسهٔ پنهانی به یادداشت‌هایتان اضافه نمی‌کند.</p>

![The same four lines with the plugin off and on. With the plugin on, Persian reads from the right, Project Settings stays together, and the minus sign precedes 0.50.](./Images/comparison.png)

## Install

In Obsidian 1.4.0 or later, open **Settings → Community plugins → Browse**. Search for **Persian RTL Smart Direction**, select **Install**, then **Enable**.

<p dir="rtl" lang="fa">برای نصب، در تنظیمات اُبسیدین بخش <strong dir="ltr">Community plugins</strong> را باز کنید. روی <strong>Browse</strong> بزنید، نام <strong dir="ltr">Persian RTL Smart Direction</strong> را جست‌وجو کنید و افزونه را نصب و فعال کنید.</p>

<details>
<summary>Install manually from GitHub</summary>

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/CreativeArcana/Obsidian-Persian-RTL-Smart-Direction/releases/latest).
2. In your vault, create the folder `.obsidian/plugins/persian-rtl-smart-direction/` and place all three files inside it.
3. Restart Obsidian and enable **Persian RTL Smart Direction** under **Settings → Community plugins**.

</details>

## Try it in a note

Copy these lines into a new note. Switch between **Live Preview**, **Source mode** and **Reading view** to compare how they appear.

```text
Unity و Git را نصب کنید.
2- Project Settings را باز کنید.
Speed = سرعت بازیکن
تغییر سرعت: -0.50
```

The list number sits on the right, the words in `Project Settings` stay in order, and the minus sign stays on the left of `0.50`. The plugin works offline and leaves your Markdown and metadata unchanged.

## How direction is chosen

| Where | What happens |
| --- | --- |
| Paragraphs, headings and list items | A Persian or Arabic word makes the block right-to-left. English-only blocks keep their existing direction. |
| Mixed sentences | English phrases stay together. Colons and equals signs between languages follow the sentence, while times like `12:30` and expressions like `x = -1/3` stay left-to-right. |
| Tables | Each rendered cell gets its own direction, so a Persian description can sit beside an English identifier. |
| Code blocks | Programming statements keep their left-to-right layout. The plugin detects Persian comments separately and treats `text`, `txt`, `plain` and `plaintext` fences as prose. |
| Obsidian interface | Note titles, tab labels, file names and property values follow their own text direction. |

If a rendered note looks out of date, open the Command Palette and run **Refresh Persian text direction**.

## Development

The plugin runs directly from `main.js`, `manifest.json` and `styles.css`. No build step is required.

Run the direction tests with Node.js.

```sh
node --test tests/direction.test.cjs
```

For visual checks, enable the Obsidian CLI, install the local plugin in a vault and open a Markdown note in editing view. Replace `Your vault` with that vault's name.

```sh
node tests/run-obsidian.cjs "Your vault"
```

These checks measure character positions in temporary, offscreen examples in Reading view and CodeMirror. They leave the open note untouched.

[Changelog](./CHANGELOG.md) · [MIT license](./LICENSE)
