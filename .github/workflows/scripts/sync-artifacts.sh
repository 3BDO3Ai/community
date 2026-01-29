#!/bin/bash
set -e
set -x

echo "Running application ..."

release="$GITHUB_COMMIT"
oldrelease="`sudo ls -ltr /app/delveng-frontend-MVP | awk '{print $11}' | cut -d '/' -f 5`"

## if git dir doesn't exist ---- building application home directory
## save last release commit id

if [[ $release != $oldrelease ]];
then

echo "$oldrelease" > ./oldrelease.out
sudo -u delveng mkdir -p /app/releases/"$release"
## sync application source code to target path
sudo rsync -az /home/runner/actions-runner/_work/delveng-frontend-MVP/delveng-frontend-MVP/ /app/releases/"$release"/
cd /var/www/staging.delveng.com && cp .env /app/releases/"$release"
## set default ownership and permissions
sudo chown -R delveng:delveng /app/releases/"$release"
sudo -u delveng chmod -R 750 /app/releases/"$release"

echo "Artifacts sync is done!!"

else

echo "Deployment is running against the samre release, aborted !!"

fi 

## sync variables in github workflow
echo "oldrelease=$oldrelease" >> $GITHUB_ENV