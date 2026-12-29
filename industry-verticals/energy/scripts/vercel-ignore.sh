#!/bin/bash
# Three Vercel projects (DEB, Avercore, SitecoreNation) build from this folder.
# A commit message with "[only sitecorenation]" or "[only deb]" leaves the other two as they are.
# Vercel: exit 0 skips the build, exit 1 builds.
project="$VERCEL_PROJECT_PRODUCTION_URL $NEXT_PUBLIC_LOCK_SITE"
if git log -1 --pretty=%B | grep -qF "[only sitecorenation]"; then
  case "$project" in
    *deb*|*avercore*) echo "Skipped: this commit is for SitecoreNation only"; exit 0 ;;
  esac
fi
if git log -1 --pretty=%B | grep -qF "[only deb]"; then
  case "$project" in
    *sitecorenation*|*avercore*) echo "Skipped: this commit is for DEB only"; exit 0 ;;
  esac
fi
exit 1
