# Personal Site - nialldesign.dev

This project is my personal portfolio web site.\
It is curently running live at [niall.design](http://nialldesign.dev).


## Development


### Set up

[Install Git](https://git-scm.com/install/)\
[Install Node and NVM](https://www.nvmnode.com/guide/installation.html)

Download code and install dev packages using Node v22:
```bash
  git clone https://github.com/NiallAins/personal-site.git;
  cd personal-site;
  nvm use 22;
  npm ci;
```

### Start development

```bash
npm run dev
```
This will auto-convert `_vars.scss` to `consts.scss.ts`, build scripts, styles, and template files to `./dist`, then repeat on file change.

Open `./dist/index.html` in browser to see changes running.\
VSCode extension "Live Server" can be used to auto-refresh browser on file change.\
Base URLs and delployment variables for both development and production are set in `./build-scripts/build-vars.js`


### Add a project

- Add project details to `data/projects.ts`, including optional custom appbar styling
- Add project image to `public/thumbnails` as `project-title-kebab-case.png`


#### External projects

- Most app pages are internal and include an appbar at the top, then an iframe which runs the app whose code is hosted elsewhere
- Some apps cannot be hosted in an iframe, and so are linked to directly
- External projects are given subdomains (`app-name.nialldesign.dev` instead of `nialldesign.dev/app-name`)
- External projects then manually import their appbar with `<script src="nialldesign.dev/app-name/script.js" />`;


### Push changes

Commit and push all changes to non-production branch in GitHub:
```bash
  npm run push "Commit message"
```


### Deploy

```bash
  npm run push-deploy "Commit message"
```
This will push all changes to non-production branch, then copy branch `main` to `prod`, build scripts and templates in production mode, and finally push to Git where changes will be reflected on GitHub Pages site.



### Analytics

- Analytics are recorded using Umami.is.
- Each page and hashed sub-page is recorded.
- Mock page view are recored when user clicks to view external code repos.
- Analytics are included in the appbar which is imported by external projects. For consistency, these analytics are mocked to appear as if they came from a standard project page.
- Analytics are also record on interactions with the Boat.


### Domain

- Primary domain and any subdomains are managed through Blacknight.com
- Standard SEO account on search.google.com