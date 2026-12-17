# Prototypes

- Open _index.html_ for the list of all prototypes
- _h5-redesign.html_ is the the9sen main page
- Sample content only

## Update a prototype

- Edit the file
- git commit -am "what changed"
- git push

## Icons, images and fonts

- Everything is in _assets_
  - _nav_: bottom nav icons, checked and unchecked, PNG and SVG
  - _icons_: menu and page icons in the default red
  - _products_: sample product drawings
  - _images_: logo, coin, group buy people, app icon
  - _fonts_: price font
  - _icons.js_: the same icons as _icons_, but they follow the theme colour
- If you change a drawing in _icons_, change it in _icons.js_ too
- Use from a prototype: assets/products/shoes.svg
- New files: git add assets

## Add a prototype

- Copy one line in _index.html_ and change the link, name and description
- git add -f path/to/file.html
- git commit -am "what changed"
- git push

Every other file in this folder is ignored on purpose (plans, API docs, scripts), except _assets_.
