# Add project specific ProGuard rules here.
# You can control the set of applied configuration files using the
# proguardFiles setting in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# If your project uses WebView with JS, uncomment the following
# and specify the fully qualified class name to the JavaScript interface
# class:
#-keepclassmembers class fqcn.of.javascript.interface.for.webview {
#   public *;
#}

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile

# 保留 Shizuku 相关类
-keep class rikka.shizuku.** { *; }

# --- R8 开启后必须保留的反射入口 ---
# ObjectBox 的实体与生成的 Box/Cursor 通过类名反射访问
-keep class io.objectbox.** { *; }
-keep @io.objectbox.annotation.Entity class * { *; }
-keep class **MyObjectBox { *; }
-keepclassmembers class * {
    @io.objectbox.annotation.* <fields>;
}

# WebView / JS 桥接方法依赖名字
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Kotlin 元数据用于反射读取函数与属性
-keep class kotlin.Metadata { *; }

# 保留泛型签名与注解，序列化与反射反推类型时需要
-keepattributes Signature,InnerClasses,EnclosingMethod,*Annotation*
# Gson TypeToken 靠匿名子类保留泛型（如 object : TypeToken<MCPConfig>() {}）。
# R8 会合并匿名子类或抹掉它的泛型签名，导致 Gson 在 TypeToken 构造时
# 抛 IllegalStateException: TypeToken must be created with a type argument
-keep class com.google.gson.reflect.TypeToken { *; }
-keep class * extends com.google.gson.reflect.TypeToken { <init>(); }
-keepclassmembers class * extends com.google.gson.reflect.TypeToken {
    <init>();
}


# --- JNI 按方法名回调，R8 改名后 native 侧会抛 NoSuchMethodError ---
# QuickJS 宿主桥：C++ 用 GetMethodID 查找 onCall(String, String)String
-keep interface com.ai.assistance.operit.core.tools.javascript.QuickJsNativeRuntime$HostBridge { *; }
-keep class com.ai.assistance.operit.core.tools.javascript.QuickJsNativeHostDispatcher { *; }
-keepclassmembers class * implements com.ai.assistance.operit.core.tools.javascript.QuickJsNativeRuntime$HostBridge {
    public java.lang.String onCall(java.lang.String, java.lang.String);
}

# 本地大模型：C++ 按名字回调 onToken / onAudioData
-keep interface com.ai.assistance.llama.LlamaNative$GenerationCallback { *; }
-keepclassmembers class * implements com.ai.assistance.llama.LlamaNative$GenerationCallback {
    public boolean onToken(java.lang.String);
}
-keep interface com.ai.assistance.mnn.MNNLlmNative$GenerationCallback { *; }
-keep interface com.ai.assistance.mnn.MNNLlmNative$AudioDataCallback { *; }
-keepclassmembers class * implements com.ai.assistance.mnn.MNNLlmNative$GenerationCallback {
    public boolean onToken(java.lang.String);
}
-keepclassmembers class * implements com.ai.assistance.mnn.MNNLlmNative$AudioDataCallback {
    public boolean onAudioData(float[], boolean);
}

# --- 第三方库的可选依赖（R8 会因缺失类直接失败）---
# PDFBox 的 JPEG2000 解码器是可插拔依赖，只有遇到 JPX 图像才会走到
-dontwarn com.gemalto.jp2.**
# JavaPoet 只在编译期生成代码，javax.lang.model 在 Android 上不存在
-dontwarn javax.lang.model.**
# Apache SSHD 的可选 JMX 与 EdDSA 实现，未被调用时不会加载
-dontwarn javax.management.**
-dontwarn net.i2p.crypto.eddsa.**

# 保留 Shower 相关 Binder IPC 类型，确保与 shower-server.jar 的类名保持一致
-keep class com.ai.assistance.shower.ShowerBinderContainer { *; }
-keep class com.ai.assistance.shower.IShowerService { *; }
-keep class com.ai.assistance.shower.IShowerVideoSink { *; }

# 保留自定义的 UserService 类及 AIDL 接口
-keep class com.ai.assistance.operit.core.tools.system.shizuku.OperitShizukuShellUserService { *; }
-keep class com.ai.assistance.operit.core.tools.system.shizuku.IOperitShizukuShellService { *; }
-keep interface com.ai.assistance.operit.core.tools.system.shizuku.IOperitShizukuShellService { *; }
-keep class com.ai.assistance.operit.core.tools.system.shizuku.IOperitShizukuShellCallback { *; }
-keep interface com.ai.assistance.operit.core.tools.system.shizuku.IOperitShizukuShellCallback { *; }
-keep class com.lyneon.cytoidinfoquerier.service.FileService { *; }
-keep class com.lyneon.cytoidinfoquerier.IFileService { *; }
-keep interface com.lyneon.cytoidinfoquerier.IFileService { *; }

# 保留 ServiceConnection 和 Binder 相关方法
-keepclassmembers class * implements android.os.Parcelable {
    public static final ** CREATOR;
}

# 保留 QuickJS 反射绑定对象
-keep class com.ai.assistance.operit.core.tools.javascript.JsEngine$JsToolCallInterface { *; }

# Rules to suppress R8 warnings about missing classes
# SVG Support
-dontwarn com.caverock.androidsvg.SVG
-dontwarn com.caverock.androidsvg.SVGParseException

# Java AWT classes (not available on Android)
-dontwarn java.awt.**
-dontwarn java.awt.color.**
-dontwarn java.awt.geom.**
-dontwarn java.awt.image.**

# Image processing libraries
-dontwarn javax.imageio.**
-dontwarn javax.xml.stream.**

# Saxon XML
-dontwarn net.sf.saxon.**

# Apache Batik
-dontwarn org.apache.batik.**

# OSGi Framework
-dontwarn org.osgi.framework.**

# XZ compression
-dontwarn org.tukaani.xz.**

# POI dependencies
-dontwarn org.apache.poi.xslf.draw.**
-dontwarn org.apache.poi.xslf.usermodel.**
-dontwarn org.apache.poi.util.**

# PDF Box dependencies
-dontwarn org.apache.pdfbox.**
-dontwarn org.apache.fontbox.**

# Apache commons compress
-dontwarn org.apache.commons.compress.archivers.sevenz.**

# xmlbeans
-dontwarn org.apache.xmlbeans.**

# GIF handling
-dontwarn pl.droidsonroids.gif.**

# Reactor BlockHound integration with Netty
-dontwarn reactor.blockhound.integration.BlockHoundIntegration
-dontwarn io.netty.util.internal.Hidden$NettyBlockHoundIntegration

# 语音识别 / 语音合成：sherpa 的 JNI 用类名与字段名直接访问 Java 侧配置对象
# （libsherpa-mnn-jni.so 里硬编码了 Lcom/k2fsa/sherpa/mnn/OnlineModelConfig; 以及
#  model、encoder、decoder、joiner、paraformer、transducer、tokens、featureDim 这些字段名）。
# R8 一旦重命名这些类或字段，点击语音模式就会在 native 初始化时抛
# NoSuchFieldError / NoSuchMethodError 而闪退。整包按名字保留，不做裁剪。
-keep class com.k2fsa.sherpa.mnn.** { *; }
-keep class com.k2fsa.sherpa.ncnn.** { *; }
-keepclasseswithmembernames class com.k2fsa.sherpa.mnn.** { native <methods>; }
-keepclasseswithmembernames class com.k2fsa.sherpa.ncnn.** { native <methods>; }
