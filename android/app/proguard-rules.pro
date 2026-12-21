# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# react-native-reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# react-native-vision-camera
-keep class com.mrousavy.camera.** { *; }
-dontwarn com.mrousavy.camera.**

# @mgcrea/vision-camera-barcode-scanner
-keep class com.visioncameracodescanner.** { *; }
-dontwarn com.visioncameracodescanner.**

# Google MLKit (used by barcode scanner)
-keep class com.google.mlkit.** { *; }
-dontwarn com.google.mlkit.**
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.android.gms.**

# react-native-worklets-core (JSI worklets)
-keep class com.worklets.** { *; }
-dontwarn com.worklets.**

# CameraX (used internally by VisionCamera)
-keep class androidx.camera.** { *; }
-dontwarn androidx.camera.**

# Prevent stripping of JNI-loaded native methods
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep annotations used by React Native / JSI
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions

# Add any project specific keep options here:
