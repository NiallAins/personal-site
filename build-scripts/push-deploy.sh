#!/usr/bin/env bash

# Push and deploy
if [ "$1" == "prod" ]; then
    if [ "$2" ]; then
        # Deploy to main
        git add .;
        git commit -m "$2";

        # Confirm Deploy after commit outputs
        node ./build-scripts/util.js "Complete deploy? (y) " 10  &&
        read resp;
        if [ "$resp" = "y" ]; then
            node ./build-scripts/util.js "Pushing to main..." 11
            git push origin main &&

            # Copy to prod
            node ./build-scripts/util.js "Resetting prod to main..." 21
            git checkout prod &&
            git reset origin/main --hard &&

            # Build in prod mode
            npm run build-prod  &&

            node ./build-scripts/util.js "Restructuring for production..." 11

            # Restructure with /dist at root
            git add *
            git rm -r -f ./data
            git rm -r -f ./public
            git rm -r -f ./scripts
            git rm -r -f ./styles
            git rm -r -f ./templates
            git rm ./README.md
            git rm ./package-lock.json
            git rm ./package.json
            git rm ./tsconfig.json
            git add -f ./dist/*
            git mv ./dist/* .
            git mv README.prod.md README.md

            # Push to prod
            node ./build-scripts/util.js "Pushing to prod..." 11
            git commit -m "Auto-deploy"
            # git push origin prod -f

            # Push to secondary repo, to serve on standard github pages url
            node ./build-scripts/util.js "Pushing to secondary repo..." 11
            node ./build-scripts/replace-base.js
            git add *
            git rm CNAME
            git commit -m "Auto-deploy"
            git push secondary prod:main -f

            # Return to main
            git checkout main
            node ./build-scripts/util.js "Deploy successful" 12 g &&
            exit 1;
        else
            node ./build-scripts/util.js "Deploy failed: Cancelled" 12 r &&
            exit 1;
        fi

        node ./build-scripts/util.js "Deploy failed: Command failed" 12 r;
    else
        node ./build-scripts/util.js "Deploy failed: Missing commit message" 12 r;
    fi

# Push only
elif [ "$1" ]; then
    # Push to main
    git add . &&
    git commit -m "$1";

    # Confirm push after commit outputs
    node ./build-scripts/util.js "Complete push? (y) " 10 &&
    read resp;
    if [ "$resp" = "y" ]; then
        node ./build-scripts/util.js "Pushing to main..." 11
        git push origin main &&
        node ./build-scripts/util.js "Push successful" 12 g &&
        exit 1;
    else
        node ./build-scripts/util.js "Push failed: Cancelled" 12 r &&
        exit 1;
    fi

     node ./build-scripts/util.js "Push failed: Command failed" 12 r;
else
     node ./build-scripts/util.js "Push failed: Missing commit message" 12 r;
fi