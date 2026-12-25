# Santa's Secret Wonderland 🎅

## Run locally (Node 18+)
    npm install
    npm run dev
    npm run build

## Deploy on Vercel
Push this folder to GitHub, then in Vercel: Add New > Project > import the repo > Deploy (Vite is auto-detected).
Or run `npx vercel` inside the folder.

## Change the photo
Replace public/images/asmita.jpg.

## Share data with friends (needed!)
Without Firebase, each person sees only their own entries.
1. console.firebase.google.com > create a project > add a Web app.
2. Create a Firestore Database.
3. In Vercel > Settings > Environment Variables, add the 4 names in .env.example with your values. Redeploy.
4. Firestore > Rules:

    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        match /{c}/{id} {
          allow read, write: if c in ['gifts','wishlist','wishes','santas'];
        }
      }
    }

**Warning:** these rules let anyone with your site read, change or delete everything. Edit/Delete ownership and Secret Santa secrecy are only hidden in the screen, not enforced. Share with trusted friends, don't post private things, and turn the rules off after Christmas. For real protection add Firebase Authentication.

Photos are compressed and stored inside Firestore documents, so Firebase Storage isn't needed.
