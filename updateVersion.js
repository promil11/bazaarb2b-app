const fs = require('fs');
const path = require('path');

// Read package.json
const packageJsonPath = path.join(__dirname, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf-8'));
const newVersion = packageJson.version;
// Update Android build.gradle
const androidBuildGradlePath = path.join(__dirname, 'android/app/build.gradle');
let androidBuildGradle = fs.readFileSync(androidBuildGradlePath, 'utf-8');
androidBuildGradle = androidBuildGradle.replace(/versionCode\s+\d+/, `versionCode ${newVersion.replace(/\./g, '')}`);
androidBuildGradle = androidBuildGradle.replace(/versionName\s+"[^"]+"/, `versionName "${newVersion}"`);
fs.writeFileSync(androidBuildGradlePath, androidBuildGradle);

// Update iOS Info.plist
const iosInfoPlistPath = path.join(__dirname, 'ios/native_app/Info.plist');
let iosInfoPlist = fs.readFileSync(iosInfoPlistPath, 'utf-8');
iosInfoPlist = iosInfoPlist.replace(/<key>CFBundleShortVersionString<\/key>\s+<string>[^<]+<\/string>/, `<key>CFBundleShortVersionString</key><string>${newVersion}</string>`);
iosInfoPlist = iosInfoPlist.replace(/<key>CFBundleVersion<\/key>\s+<string>\d+<\/string>/, `<key>CFBundleVersion</key><string>1</string>`); // Increment CFBundleVersion as per your strategy
fs.writeFileSync(iosInfoPlistPath, iosInfoPlist);

const updateVersionInDB = async () => {
    try {
        const slug = "force-update"; // Define the correct slug
        const config = {
            authorization: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhT2JqIjp7InVzZXJJZCI6MTYxOSwiZmlyc3ROYW1lIjoiUHJvbWlsIiwibGFzdE5hbWUiOiJUZXN0ZXIiLCJmdWxsTmFtZSI6IlByb21pbCBUZXN0ZXIiLCJlbWFpbCI6InByb21pbGphaW4xMUBnbWFpbC5jb20iLCJjcmVhdGVkQnkiOjAsInJvbGVJZCI6MTUsInJvbGVOYW1lIjoiRHJvcHNoaXBwZXIiLCJ1c2VyUm9sZSI6NH0sImlhdCI6MTczOTE4ODA5MywiZXhwIjoxNzM5Mjc0NDkzfQ.VRnIwHdU9b43rKL9tPv8UmVqjbgdkG0HY0AytlR1Xzg`, // Replace with actual token
            "Content-Type": "application/json",
        };
        const data = await fetch(
            // `https://phpstack-875002-4745756.cloudwaysapps.com/en/stg-backend/api/update-bazaar-settings/${slug}`,
            `https://bazaarb2b.de/en/backend/api/update-bazaar-settings/${slug}`,
            {
                method: "PUT",
                body: JSON.stringify({ status: 0, value: "1.3.1" }),
                headers: config
            }
        );
        const response = await data.json()
        if (response.status === 1) {
            console.log(` Version updated successfully`);
        } else {
            console.error(`Failed to update version`);
        }
    } catch (error) {
        console.error("Error updating version:");
    }
};
// Call the function to update the version
updateVersionInDB();
