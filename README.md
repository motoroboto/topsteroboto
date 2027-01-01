# Topsters 3

A website for creating charts with books, music, and games.

## Contributing

I'm happy to accept contributions for anything in the list of issues. Please leave a comment when you begin to work on an issue so no one else duplicates your work.

If you want to change something not listed in the issues, open an issue to propose it. For the most part I'm not interested in big design changes, but I'm always open to new item categories, performance improvements, or other bug fixes.

Keep in mind that this project started as a personal portfolio project when I had very little programming experience. The code isn't very professional and there's a lot of room for improvement.

## Project setup

### Install dependencies
```
npm install
```

### Configure Supabase accounts

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` from your Supabase project. In the Supabase SQL Editor,
run [`supabase/schema.sql`](./supabase/schema.sql) to create the private,
row-level-secured `saved_charts` table. Restart the dev server after changing
the environment file, and enable email/password sign-in in Supabase Auth. Do
not put a Supabase service-role key in the frontend.

If you already created the table before the authenticated-role grants were
added, run these statements in the Supabase SQL Editor:

```sql
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.saved_charts to authenticated;
```
These grants do not bypass the table's row-level security policies.

For GitHub Pages deployments, `.env.local` is not uploaded to GitHub. Add
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository Actions secrets
under **Settings → Secrets and variables → Actions**; the deploy workflow uses
those values during its build. Set **Settings → Pages → Build and deployment →
Source** to **GitHub Actions** so Pages deploys the Vite build artifact instead
of trying to publish the repository source with Jekyll. The anon key is exposed
in the client bundle as expected for Supabase browser clients, so keep
row-level security enabled.

This repository is hosted at
`https://motoroboto.github.io/topsteroboto/`. Leave the **Custom domain** field
in **Settings → Pages** empty. If Supabase email confirmation is enabled, update
the Site URL and allowed redirect URLs in Supabase Auth to use this project URL.

### Compiles and hot-reloads for development
```
npm run dev
```

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files

Please make sure your changes pass the linter before opening a PR.

```
npm run lint
```
