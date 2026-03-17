# Clinic CMS Frontend

Next.js frontend for the Clinic CMS API. Built quickly for the clinic.

## Stack rundown
* **Next.js 14** (App Router mostly)
* **Tailwind** for styles
* **Axios** to hit the backend
* JS-cookies to stash the JWT

## Running it locally

Just standard npm stuff:
```bash
npm install
npm run dev
```

Then go to localhost:3000 to see it running.

## Login

Can't sign up directly on the site. Your clinic admin creates accounts and gives you the email/pass. Just use those to login on the main page. It automatically pushes you to your own dashboard depending on if you are a doctor, patient, or reception.

## Where things are

* `/app` - main pages
  * `login/` - where everybody signs in
  * `admin/` - admin dash and user list
  * `appointments/` - patients see their stuff here
  * `queue/` - receptionist daily view
  * `doctor/` - today's patient queue for docs
* `/components` - reusable UI like the Sidebar and toast alerts
* `/lib` - api setup and localstorage/cookie wrappers
* `/types` - typescript definitions

## API URL
Right now the API hits `https://cmsback.sampaarsh.cloud`. You can change `BASE_URL` in `lib/api.ts` if you want to run the backend locally on port 8000.

## Note
Everything is scoped around the clinic token. If you login as a patient for clinic A, you only see stuff for clinic A. Token expires in a week usually.
