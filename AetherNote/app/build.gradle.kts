plugins {
    id("com.android.application")
}
android {
    namespace = "com.aethernote.app"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.aethernote.app"
        minSdk = 23
        targetSdk = 35
        versionCode = 11
        versionName = "2.5.0"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
