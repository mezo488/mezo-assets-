plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.jetbrains.kotlin.android)
}

android {
    namespace = "com.kira.fahim"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.kira.fahim"

        minSdk = 33
        targetSdk = 36

        versionCode = 1
        versionName = "0.1"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    signingConfigs {
        // Fixed debug-grade key committed to the repo, so every CI build is signed
        // with the same certificate and each APK installs as an update over the last.
        create("fahim") {
            storeFile = rootProject.file("keystore/fahim-release.p12")
            storeType = "PKCS12"
            storePassword = "kirafahim2026"
            keyAlias = "fahim"
            keyPassword = "kirafahim2026"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("fahim")
            isMinifyEnabled = false
            isShrinkResources = false
            proguardFiles(
                getDefaultProguardFile("proguard-android.txt"),
                "proguard-rules.pro"
            )
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(libs.bundles.androidx)
    implementation(libs.material)

    implementation(project(":lib"))

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
}
