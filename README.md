# Athens Global Prime Tour and Travels: website

Plain HTML, CSS and JavaScript. No build step.

## Open it in VS Code

1. Unzip the folder and choose File > Open Folder in VS Code.
2. Install the "Live Server" extension, then right-click `index.html` and choose "Open with Live Server".

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `destinations.html` | Destinations |
| `tours.html` | Tours (with filters) |
| `about.html` | About us |
| `contact.html` | Contact, quote form and FAQ |
| `policies.html` | Privacy, terms and cancellation |

Shared files: `css/style.css` (colours at the top) and `js/main.js` (your email, WhatsApp and phone at the top).

The header and footer are repeated in each page. If you change a link or contact detail there, change it in every page (VS Code: Edit > Replace in Files).

## To do before launch

- Replace every `[PLACEHOLDER]` (search for `[` across the folder).
- Add photos in an `images/` folder and set them as `background-image` on the `.photo` blocks.
- Fill in `CONTACT_EMAIL`, `WHATSAPP_NUMBER` and `PHONE_NUMBER` in `js/main.js`.
- Add real customer reviews, and only with permission.
- Have the policies page reviewed by a lawyer.
