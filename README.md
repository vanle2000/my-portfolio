# Elizabeth Van Le | Academic portfolio

This GitHub Pages site uses Jekyll and the existing Pages workflow. The homepage, publication, and project notes share the layout in `_layouts/academic.html`. The previous front page and detail URLs still work. The generated paths support a project subdirectory such as `/my-portfolio/`.

## Editing the site

- Edit `index.html` to update the biography, news, featured work, experience, and education.
- Edit the corresponding files in `projects/` and `research/` to change a study or paper. Preserve each permalink. The old section index files send visitors to the matching section of the homepage.
- Use `_layouts/academic.html` for the shared navigation, footer, and page metadata. The academic layout uses its own HTML content instead of loading the older theme’s data files.
- Change typography or spacing in `assets/style.css`. The local Albert Sans font is distributed under the SIL Open Font License in `assets/albert-license.txt`.
- When updating a publication, update the on-page BibTeX and the downloadable citation together. The profile photo uses CSS framing. The CV link opens `assets/Elizabeth-Van-Le-CV.pdf`.

## Local preview

Use Ruby 3.3 and Bundler. Run `bundle install`, then `bundle exec jekyll serve --baseurl /my-portfolio`. Open `http://localhost:4000/my-portfolio/`. Check the links to the CV, paper, and project pages before merging.

The existing Actions workflow deploys pushes to main. Review the portrait, CV, and profile text before publishing.
