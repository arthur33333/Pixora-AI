import { DramaSessionStore } from "./drama-session.mjs";
import {
  isValidQuadrilateral,
  mapToDestinationCoordinates,
  solveAffineTransform,
  solveInversePerspective
} from "./mockup-studio.mjs";
import {
  buildNarrativeRequest,
  validateContinuity
} from "./narrative-engine.mjs";

const translations = {
fr: {
workspace:"ESPACE DE TRAVAIL",overview:"Vue d'ensemble",imageStudio:"Studio Image",videoStudio:"Studio Vidéo",editor:"Éditeur IA",library:"Mes créations",yourCredits:"Vos crédits",creditsInfo:"Les crédits apparaîtront lorsque la facturation sera activée.",viewPlans:"Voir les offres",freeWorkspace:"Édition fondation",foundationMode:"Mode fondation",creativeWorkspace:"VOTRE ESPACE CRÉATIF",welcome:"Créez sans",imagination:"limites.",welcomeSub:"Transformez vos idées en visuels extraordinaires. Votre univers créatif commence ici.",studioReady:"Socle du studio prêt",visualCreation:"CRÉATION VISUELLE",createImages:"Imaginez-le.\nVisualisez-le.",imageDescription:"Donnez vie à vos idées avec des images IA expressives.",openImageStudio:"Ouvrir Studio Image",motionCreation:"CRÉATION VIDÉO",createVideos:"Donnez vie\naux idées.",videoDescription:"Transformez un texte ou une image en concept cinématographique.",openVideoStudio:"Ouvrir Studio Vidéo",creativeTools:"OUTILS CRÉATIFS",startCreating:"Commencez à créer",toolsNote:"Choisissez un espace pour commencer",textToImage:"Texte vers image",textToImageSub:"Créez des visuels à partir de mots",imageToVideo:"Image vers vidéo",imageToVideoSub:"Donnez vie à une image fixe",imageEditor:"Éditeur d'image",imageEditorSub:"Affinez votre direction artistique",YOUR_LIBRARY:"VOTRE BIBLIOTHÈQUE",recentCreations:"Créations récentes",viewAll:"Tout voir ↗",nothingYet:"Votre toile attend vos idées.",nothingYetSub:"Vos images et vidéos apparaîtront ici.",startFirst:"Lancer votre première création",SYSTEM:"SYSTÈME",studioStatus:"État du studio",online:"EN LIGNE",interface:"Interface",operational:"Opérationnelle",imageEngine:"Moteur d'images",videoEngine:"Moteur vidéo",notConnected:"Non connecté",apiNotice:"L'API de génération attend la configuration du fournisseur.",footer:"Créé pour la nouvelle génération de créateurs.",promptLabel:"Votre description",aspectRatio:"Format",styleLabel:"Style visuel",addReference:"Ajouter une image de référence (facultatif)",uploadHint:"PNG, JPG ou WEBP (max 5 Mo)",imagePreviewEmpty:"Votre image générée apparaîtra ici",videoPreviewEmpty:"Votre vidéo générée apparaîtra ici",generate:"Générer",imageModalTitle:"Studio Image",videoModalTitle:"Studio Vidéo",imageModalDescription:"Décrivez l'image que vous souhaitez créer.",videoModalDescription:"Décrivez le mouvement ou la scène que vous souhaitez créer.",providerMissing:"Le studio est prêt, mais aucun moteur IA n'est connecté. Aucune génération n'a été simulée.",promptRequired:"Veuillez saisir une description.",uploadError:"Choisissez une image PNG, JPG ou WEBP.",uploadTooLarge:"L'image de référence doit faire 5 Mo maximum."},
en: {
workspace:"WORKSPACE",overview:"Overview",imageStudio:"Image Studio",videoStudio:"Video Studio",editor:"AI Editor",library:"My creations",yourCredits:"Your credits",creditsInfo:"Credits will appear when billing is activated.",viewPlans:"View plans",freeWorkspace:"Foundation edition",foundationMode:"Foundation mode",creativeWorkspace:"YOUR CREATIVE WORKSPACE",welcome:"Create beyond",imagination:"imagination.",welcomeSub:"Turn your ideas into extraordinary visuals. Your creative universe starts here.",studioReady:"Studio foundation ready",visualCreation:"VISUAL CREATION",createImages:"Imagine it.\nSee it.",imageDescription:"Bring your ideas to life with expressive AI imagery.",openImageStudio:"Open Image Studio",motionCreation:"MOTION CREATION",createVideos:"Make ideas\nmove.",videoDescription:"Transform a prompt or still image into a cinematic concept.",openVideoStudio:"Open Video Studio",creativeTools:"CREATIVE TOOLS",startCreating:"Start creating",toolsNote:"Choose a canvas to begin",textToImage:"Text to image",textToImageSub:"Generate visuals from words",imageToVideo:"Image to video",imageToVideoSub:"Bring a still image to life",imageEditor:"Image editor",imageEditorSub:"Refine your visual direction",YOUR_LIBRARY:"YOUR LIBRARY",recentCreations:"Recent creations",viewAll:"View all ↗",nothingYet:"Your canvas is waiting.",nothingYetSub:"Your generated images and videos will appear here.",startFirst:"Start your first creation",SYSTEM:"SYSTEM",studioStatus:"Studio status",online:"ONLINE",interface:"Interface",operational:"Operational",imageEngine:"Image engine",videoEngine:"Video engine",notConnected:"Not connected",apiNotice:"Generation API awaits provider setup.",promptLabel:"Your prompt",aspectRatio:"Aspect ratio",styleLabel:"Visual style",addReference:"Add a reference image (optional)",uploadHint:"PNG, JPG or WEBP (max 5 MB)",imagePreviewEmpty:"Your generated image will appear here",videoPreviewEmpty:"Your generated video will appear here",generate:"Generate",imageModalTitle:"Image Studio",videoModalTitle:"Video Studio",imageModalDescription:"Describe the image you want to create.",videoModalDescription:"Describe the motion or scene you want to create.",providerMissing:"The studio is ready, but no AI engine is connected. No generation has been simulated.",promptRequired:"Please enter a prompt.",uploadError:"Choose a PNG, JPG or WEBP image.",uploadTooLarge:"The reference image must be 5 MB or less."},
ar: {
workspace:"مساحة العمل",overview:"نظرة عامة",imageStudio:"استوديو الصور",videoStudio:"استوديو الفيديو",editor:"محرر الذكاء الاصطناعي",library:"إبداعاتي",yourCredits:"رصيدك",creditsInfo:"سيظهر الرصيد عند تفعيل الفوترة.",viewPlans:"عرض الخطط",freeWorkspace:"الإصدار التأسيسي",foundationMode:"الوضع التأسيسي",creativeWorkspace:"مساحتك الإبداعية",welcome:"أطلق",imagination:"خيالك.",welcomeSub:"حوّل أفكارك إلى أعمال بصرية استثنائية. يبدأ عالمك الإبداعي من هنا.",studioReady:"الاستوديو جاهز",visualCreation:"إنشاء الصور",createImages:"تخيّلها.\nشاهدها.",imageDescription:"حوّل أفكارك إلى صور مميزة بالذكاء الاصطناعي.",openImageStudio:"افتح استوديو الصور",motionCreation:"إنشاء الفيديو",createVideos:"حرّك\nأفكارك.",videoDescription:"حوّل النص أو الصورة إلى مشهد سينمائي.",openVideoStudio:"افتح استوديو الفيديو",creativeTools:"الأدوات الإبداعية",startCreating:"ابدأ الإبداع",toolsNote:"اختر مساحة للبدء",textToImage:"نص إلى صورة",textToImageSub:"أنشئ صوراً من الكلمات",imageToVideo:"صورة إلى فيديو",imageToVideoSub:"أضف الحركة إلى صورة ثابتة",imageEditor:"محرر الصور",imageEditorSub:"حسّن أسلوبك البصري",YOUR_LIBRARY:"مكتبتك",recentCreations:"أحدث الإبداعات",viewAll:"عرض الكل ↗",nothingYet:"مساحتك تنتظر أفكارك.",nothingYetSub:"ستظهر صورك ومقاطع الفيديو هنا.",startFirst:"ابدأ أول إبداع",SYSTEM:"النظام",studioStatus:"حالة الاستوديو",online:"متصل",interface:"الواجهة",operational:"تعمل",imageEngine:"محرك الصور",videoEngine:"محرك الفيديو",notConnected:"غير متصل",apiNotice:"واجهة التوليد تنتظر إعداد مزود الخدمة.",footer:"صُنع للجيل القادم من المبدعين.",promptLabel:"وصفك",aspectRatio:"نسبة العرض",styleLabel:"النمط البصري",addReference:"أضف صورة مرجعية (اختياري)",uploadHint:"PNG أو JPG أو WEBP (حد أقصى 5 ميجابايت)",imagePreviewEmpty:"ستظهر صورتك المُنشأة هنا",videoPreviewEmpty:"سيظهر الفيديو المُنشأ هنا",generate:"إنشاء",imageModalTitle:"استوديو الصور",videoModalTitle:"استوديو الفيديو",imageModalDescription:"صف الصورة التي تريد إنشاءها.",videoModalDescription:"صف الحركة أو المشهد الذي تريد إنشاءه.",providerMissing:"الاستوديو جاهز، لكن لم يتم ربط محرك ذكاء اصطناعي. لم تتم محاكاة أي عملية إنشاء.",promptRequired:"يرجى إدخال وصف.",uploadError:"اختر صورة PNG أو JPG أو WEBP.",uploadTooLarge:"يجب ألا يتجاوز حجم الصورة المرجعية 5 ميجابايت."}
};

const mockupTranslations = {
  fr: {
    mockupStudio:"Mockup calendrier",mockupEyebrow:"STUDIO MOCKUP",mockupTitle:"Calendrier en perspective",
    mockupDescription:"Créez une scène de mockup, puis positionnez votre visuel de calendrier et exportez un PNG.",
    mockupWorkflowLabel:"Étapes du mockup",mockupPresetsLabel:"Presets de prompt",mockupCornersLabel:"Coins de perspective",
    mockupCanvasLabel:"Aperçu du mockup calendrier",
    mockupStepCreate:"Créer un mockup",mockupStepAdjust:"Ajuster le calendrier",
    mockupStepCreateDescription:"Choisissez un preset de prompt, générez-le avec le moteur d'images connecté ou importez une photo.",
    mockupStepAdjustDescription:"Importez votre visuel de calendrier, puis positionnez-le et ajustez-le sur la scène.",
    mockupPresetWall:"Calendrier mural",mockupPresetWallHint:"Intérieur lumineux et réaliste",
    mockupPresetDesk:"Calendrier de bureau",mockupPresetDeskHint:"Bureau studio minimaliste",
    mockupPresetLifestyle:"Scène éditoriale",mockupPresetLifestyleHint:"Ambiance chaleureuse",
    mockupPromptLabel:"Décrivez la scène du mockup",
    mockupPromptPlaceholder:"Ex. Un calendrier mural dans un intérieur lumineux, mur neutre, lumière naturelle douce...",
    mockupStyleLabel:"Style visuel",mockupStylePhotoreal:"Photorealiste",mockupStyleCinematic:"Cinématique",
    mockupStyle3d:"Rendu 3D",mockupStyleIllustration:"Illustration",
    mockupGenerateScene:"Générer la scène",mockupImportPhoto:"Importer une photo",
    mockupSceneReady:"Scène de mockup prête",mockupGeneratedScene:"Scène générée",
    mockupContinue:"Continuer vers le réglage du calendrier",
    mockupBackToScene:"← Retour à la scène",mockupScale:"Échelle",
    mockupPositionX:"Position horizontale",mockupPositionY:"Position verticale",
    mockupGenerating:"Génération de la scène en cours…",
    mockupGenerationError:"La génération du mockup a échoué.",
    mockupPromptRequired:"Décrivez la scène ou choisissez un preset.",
    mockupBaseReady:"Scène prête. Vous pouvez passer à l'ajustement du calendrier.",
    mockupSceneImported:"Photo du mockup importée. Vous pouvez passer à l'ajustement.",
    mockupPreviewTitle:"Aperçu",mockupLocalOnly:"Traitement local",
    mockupBackgroundLabel:"Photo du mockup",mockupArtworkLabel:"Visuel du calendrier",
    mockupChooseBackground:"Importer la photo du mockup",mockupChooseArtwork:"Importer le visuel du calendrier",
    mockupNoBackground:"Aucune photo de mockup sélectionnée",mockupNoArtwork:"Aucun visuel de calendrier sélectionné",
    mockupUploadHint:"PNG, JPG ou WEBP · 20 Mo maximum par image",
    mockupCornerTitle:"Positionner les quatre coins",
    mockupCornerInstructions:"Choisissez un coin et cliquez sur la scène, ou faites glisser une poignée.",
    mockupCornerTL:"Haut gauche",mockupCornerTR:"Haut droite",mockupCornerBR:"Bas droite",mockupCornerBL:"Bas gauche",
    mockupBlendMode:"Mode de fusion",mockupBlendNormal:"Normal",mockupBlendMultiply:"Produit (Multiply)",
    mockupOpacity:"Opacité",mockupResetCorners:"Réinitialiser le placement",mockupSetCornersFirst:"Placez d'abord les quatre coins.",
    mockupExportPng:"Exporter en PNG",
    mockupPreviewEmpty:"Générez une scène ou importez une photo de mockup pour commencer.",
    mockupNeedArtwork:"Importez le visuel du calendrier.",
    mockupNeedCorners:"Placez les quatre coins sur la photo pour prévisualiser le résultat.",
    mockupInvalidCorners:"Les coins se croisent ou ne forment pas un quadrilatère valide. Ajustez leur position.",
    mockupPreviewReady:"Aperçu prêt. L'export est calculé à la résolution de l'image du mockup.",
    mockupImageInvalid:"Le fichier doit être une image PNG, JPG ou WEBP.",
    mockupImageTooLarge:"Chaque image doit faire 20 Mo maximum.",
    mockupImageLoadError:"Impossible de lire cette image.",
    mockupExportError:"L'export PNG a échoué. Vérifiez la taille des images puis réessayez.",
    mockupCornerSelected:"Coin sélectionné : {corner}"
  },
  en: {
    mockupStudio:"Calendar mockup",mockupEyebrow:"MOCKUP STUDIO",mockupTitle:"Perspective calendar",
    mockupDescription:"Create a mockup scene, then position your calendar artwork and export a PNG.",
    mockupWorkflowLabel:"Mockup workflow steps",mockupPresetsLabel:"Prompt presets",mockupCornersLabel:"Perspective corners",
    mockupCanvasLabel:"Calendar mockup preview",
    mockupStepCreate:"Create a mockup",mockupStepAdjust:"Adjust the calendar",
    mockupStepCreateDescription:"Choose a scene prompt preset, generate it with the connected image engine, or import your own photo.",
    mockupStepAdjustDescription:"Import your calendar artwork, then position and refine it on the scene.",
    mockupPresetWall:"Wall calendar",mockupPresetWallHint:"Bright, realistic interior",
    mockupPresetDesk:"Desk calendar",mockupPresetDeskHint:"Minimal studio desk",
    mockupPresetLifestyle:"Editorial scene",mockupPresetLifestyleHint:"Warm lifestyle setting",
    mockupPromptLabel:"Describe the mockup scene",
    mockupPromptPlaceholder:"E.g. A wall calendar in a bright interior, neutral wall, soft natural light...",
    mockupStyleLabel:"Visual style",mockupStylePhotoreal:"Photorealistic",mockupStyleCinematic:"Cinematic",
    mockupStyle3d:"3D render",mockupStyleIllustration:"Illustration",
    mockupGenerateScene:"Generate mockup scene",mockupImportPhoto:"Import a photo instead",
    mockupSceneReady:"Mockup scene ready",mockupGeneratedScene:"Generated scene",
    mockupContinue:"Continue to calendar adjustment",
    mockupBackToScene:"← Back to mockup scene",mockupScale:"Scale",
    mockupPositionX:"Horizontal position",mockupPositionY:"Vertical position",
    mockupGenerating:"Generating the mockup scene…",
    mockupGenerationError:"Mockup scene generation failed.",
    mockupPromptRequired:"Describe the scene or choose a preset.",
    mockupBaseReady:"Scene ready. Continue to calendar adjustment.",
    mockupSceneImported:"Mockup photo imported. Continue to adjustment.",
    mockupPreviewTitle:"Preview",mockupLocalOnly:"Local processing",
    mockupBackgroundLabel:"Mockup photo",mockupArtworkLabel:"Calendar artwork",
    mockupChooseBackground:"Choose mockup photo",mockupChooseArtwork:"Choose calendar artwork",
    mockupNoBackground:"No mockup photo selected",mockupNoArtwork:"No calendar artwork selected",
    mockupUploadHint:"PNG, JPG, or WEBP · 20 MB maximum per image",
    mockupCornerTitle:"Position the four corners",
    mockupCornerInstructions:"Select a corner and click the scene, or drag a visible handle.",
    mockupCornerTL:"Top left",mockupCornerTR:"Top right",mockupCornerBR:"Bottom right",mockupCornerBL:"Bottom left",
    mockupBlendMode:"Blend mode",mockupBlendNormal:"Normal",mockupBlendMultiply:"Multiply",
    mockupOpacity:"Opacity",mockupResetCorners:"Reset placement",mockupSetCornersFirst:"Place all four corners first.",
    mockupExportPng:"Export PNG",
    mockupPreviewEmpty:"Generate a scene or import a mockup photo to get started.",
    mockupNeedArtwork:"Choose the calendar artwork.",
    mockupNeedCorners:"Place all four corners on the photo to preview the result.",
    mockupInvalidCorners:"The corners cross or do not form a valid quadrilateral. Adjust their positions.",
    mockupPreviewReady:"Preview ready. Export uses the mockup image resolution.",
    mockupImageInvalid:"Choose a PNG, JPG, or WEBP image.",
    mockupImageTooLarge:"Each image must be 20 MB or smaller.",
    mockupImageLoadError:"Could not read this image.",
    mockupExportError:"PNG export failed. Check image sizes and try again.",
    mockupCornerSelected:"Selected corner: {corner}"
  },
  ar: {
    mockupStudio:"نموذج التقويم",mockupEyebrow:"استوديو النماذج",mockupTitle:"تقويم بمنظور واقعي",
    mockupDescription:"أنشئ مشهد النموذج، ثم ضع تصميم التقويم واضبطه وصدّر ملف PNG.",
    mockupWorkflowLabel:"خطوات إعداد النموذج",mockupPresetsLabel:"أوصاف جاهزة",mockupCornersLabel:"زوايا المنظور",
    mockupCanvasLabel:"معاينة نموذج التقويم",
    mockupStepCreate:"إنشاء نموذج",mockupStepAdjust:"ضبط التقويم",
    mockupStepCreateDescription:"اختر وصفاً جاهزاً للمشهد، أو أنشئه بمحرك الصور المتصل، أو استورد صورتك.",
    mockupStepAdjustDescription:"استورد تصميم التقويم ثم ضعه واضبطه على المشهد.",
    mockupPresetWall:"تقويم جداري",mockupPresetWallHint:"غرفة مشرقة وواقعية",
    mockupPresetDesk:"تقويم مكتبي",mockupPresetDeskHint:"مكتب استوديو بسيط",
    mockupPresetLifestyle:"مشهد تحريري",mockupPresetLifestyleHint:"أجواء دافئة",
    mockupPromptLabel:"صف مشهد النموذج",
    mockupPromptPlaceholder:"مثال: تقويم جداري في غرفة مشرقة، جدار محايد، وإضاءة طبيعية ناعمة...",
    mockupStyleLabel:"النمط البصري",mockupStylePhotoreal:"واقعي",mockupStyleCinematic:"سينمائي",
    mockupStyle3d:"تصيير ثلاثي الأبعاد",mockupStyleIllustration:"رسم توضيحي",
    mockupGenerateScene:"إنشاء مشهد النموذج",mockupImportPhoto:"استورد صورة بدلاً من ذلك",
    mockupSceneReady:"مشهد النموذج جاهز",mockupGeneratedScene:"مشهد مُنشأ",
    mockupContinue:"تابع إلى ضبط التقويم",
    mockupBackToScene:"← العودة إلى مشهد النموذج",mockupScale:"الحجم",
    mockupPositionX:"الموضع الأفقي",mockupPositionY:"الموضع العمودي",
    mockupGenerating:"جارٍ إنشاء مشهد النموذج…",
    mockupGenerationError:"فشل إنشاء مشهد النموذج.",
    mockupPromptRequired:"صف المشهد أو اختر وصفاً جاهزاً.",
    mockupBaseReady:"المشهد جاهز. يمكنك المتابعة لضبط التقويم.",
    mockupSceneImported:"تم استيراد صورة النموذج. تابع إلى الضبط.",
    mockupPreviewTitle:"معاينة",mockupLocalOnly:"معالجة محلية",
    mockupBackgroundLabel:"صورة النموذج",mockupArtworkLabel:"تصميم التقويم",
    mockupChooseBackground:"اختر صورة النموذج",mockupChooseArtwork:"اختر تصميم التقويم",
    mockupNoBackground:"لم يتم اختيار صورة نموذج",mockupNoArtwork:"لم يتم اختيار تصميم التقويم",
    mockupUploadHint:"PNG أو JPG أو WEBP · الحد الأقصى 20 ميغابايت لكل صورة",
    mockupCornerTitle:"ضبط الزوايا الأربع",
    mockupCornerInstructions:"اختر زاوية وانقر على المشهد، أو اسحب إحدى المقابض الظاهرة.",
    mockupCornerTL:"أعلى اليسار",mockupCornerTR:"أعلى اليمين",mockupCornerBR:"أسفل اليمين",mockupCornerBL:"أسفل اليسار",
    mockupBlendMode:"وضع المزج",mockupBlendNormal:"عادي",mockupBlendMultiply:"ضرب (Multiply)",
    mockupOpacity:"العتامة",mockupResetCorners:"إعادة ضبط الموضع",mockupSetCornersFirst:"ضع الزوايا الأربع أولاً.",
    mockupExportPng:"تصدير PNG",
    mockupPreviewEmpty:"أنشئ مشهداً أو استورد صورة نموذج للبدء.",
    mockupNeedArtwork:"اختر تصميم التقويم.",
    mockupNeedCorners:"ضع الزوايا الأربع على الصورة لمعاينة النتيجة.",
    mockupInvalidCorners:"الزوايا متقاطعة أو لا تشكل شكلاً رباعياً صالحاً. عدّل مواقعها.",
    mockupPreviewReady:"المعاينة جاهزة. يتم التصدير بدقة صورة النموذج.",
    mockupImageInvalid:"اختر صورة بصيغة PNG أو JPG أو WEBP.",
    mockupImageTooLarge:"يجب ألا يتجاوز حجم كل صورة 20 ميغابايت.",
    mockupImageLoadError:"تعذرت قراءة هذه الصورة.",
    mockupExportError:"تعذر تصدير PNG. تحقق من أحجام الصور ثم أعد المحاولة.",
    mockupCornerSelected:"الزاوية المحددة: {corner}"
  }
};

const dramaTranslations = {
  fr: {
    dramaStudio:"Drama Studio",dramaEyebrow:"PIXORA AI · DRAMA STUDIO",dramaTitle:"Drama Studio",
    dramaSubtitle:"Imaginez, structurez et développez votre prochaine série.",dramaNewSeriesAction:"Nouvelle série",
    dramaSessionNotice:"Les projets créés ici restent en mémoire uniquement et disparaissent au rechargement. D1 n'est pas encore connecté.",
    dramaOverviewTab:"Vue d'ensemble",dramaLibraryTab:"Mes séries",dramaCreateTab:"Créer une série",
    dramaSeasonsTab:"Saisons",dramaEpisodesTab:"Épisodes",dramaCharactersTab:"Personnages",
    dramaScriptsTab:"Scénarios",dramaStoryboardsTab:"Storyboards",dramaWorkspaceLabel:"ESPACE DE CRÉATION",
    dramaWelcome:"Votre prochaine histoire commence ici.",
    dramaWelcomeBody:"Posez les fondations de votre univers, de ses personnages et de ses saisons dans un espace dédié.",
    dramaStartCreate:"Créer un projet",dramaOpenLibrary:"Ouvrir la bibliothèque",dramaRecentTitle:"Projets de la session",
    dramaViewAll:"Tout afficher ↗",dramaEmptyLibraryTitle:"Aucune série pour le moment",
    dramaEmptyLibraryBody:"Votre bibliothèque est prête à accueillir votre première série.",
    dramaAddFirstSeries:"Créer la première série",dramaSeasonsDescription:"Structurez l'évolution de votre histoire.",
    dramaEpisodesDescription:"Préparez vos formats courts ou longs.",dramaCharactersDescription:"Développez des personnages cohérents.",
    dramaScriptsDescription:"Organisez intrigues, scènes et dialogues.",
    dramaStoryboardsDescription:"Préparez vos séquences visuelles.",
    dramaLibraryTitle:"Bibliothèque de séries",
    dramaLibraryDescription:"Retrouvez les fiches créées dans cette session.",
    dramaFormTitle:"Nouvelle série",dramaFormDescription:"Définissez le brief initial de votre projet.",
    dramaFieldTitle:"Titre du projet",dramaTitlePlaceholder:"Ex. : Les heures silencieuses",
    dramaFieldGenre:"Genre",dramaChooseOption:"Choisir un genre",genreDrama:"Drame",genreRomance:"Romance",
    genreThriller:"Thriller",genreCrime:"Policier",genreHistorical:"Historique",genreFantasy:"Fantastique",
    genreScifi:"Science-fiction",genreHorror:"Horreur",genreComedy:"Comédie",genreAdventure:"Aventure",
    dramaFieldLanguage:"Langue principale",languageFrench:"Français",languageEnglish:"Anglais",languageArabic:"Arabe",
    dramaFieldAudience:"Public cible",audienceGeneral:"Grand public",audienceFamily:"Familial",
    audienceTeen:"Adolescents",audienceAdult:"Adultes",dramaFieldCountry:"Pays / région",
    dramaCountryPlaceholder:"Ex. : Maroc, Québec, Corée du Sud",dramaFieldCulture:"Contexte culturel",
    dramaCulturePlaceholder:"Époque, contexte social, coutumes ou repères culturels importants",
    dramaFieldSeriesFormat:"Format de série",seriesFormatMini:"Mini-série",seriesFormatLong:"Série longue",
    dramaFieldSeasons:"Nombre de saisons",dramaFieldEpisodes:"Épisodes par saison",
    dramaFieldDuration:"Durée cible par épisode",durationShortGroup:"Épisodes courts",
    durationLongGroup:"Épisodes longs",duration5:"5 min",duration10:"10 min",duration15:"15 min",
    duration20:"20 min",duration30:"30 min",duration45:"45 min",duration60:"60 min",duration90:"90 min",
    dramaFieldVisualStyle:"Style visuel",visualStyleCinematic:"Cinématographique",
    visualStyleNaturalistic:"Naturalisme contemporain",visualStyleStylized:"Animation stylisée",
    visualStyleNoir:"Noir / contrasté",visualStylePeriod:"Reconstitution d'époque",
    dramaFieldIdea:"Idée initiale",
    dramaIdeaPlaceholder:"Décrivez le concept, le conflit central ou l'émotion que vous souhaitez explorer.",
    dramaSessionFormNote:"Cette fiche ne sera conservée que dans cette session jusqu'à l'intégration de D1.",
    dramaCreateSessionButton:"Ajouter à la session",dramaSessionAdded:"Fiche ajoutée à cette session uniquement.",
    dramaRequiredFields:"Renseignez le titre, le pays, le contexte culturel et l'idée initiale.",
    dramaMetadataEpisodes:"épisodes / saison",dramaMetadataSeasons:"saisons",dramaMetadataMinutes:"min / épisode",
    dramaOpenSeries:"Ouvrir le projet",dramaSelectedSeries:"Projet sélectionné",
    dramaNoSelection:"Aucun projet sélectionné",dramaSeasonsTitle:"Architecture des saisons",
    dramaEpisodesTitle:"Épisodes",dramaCharactersTitle:"Character Studio",
    dramaScriptsTitle:"Script Studio",dramaStoryboardsTitle:"Storyboard Studio",
    dramaSectionReadyTitle:"Espace prêt à être structuré",
    dramaSectionFutureNote:"L'édition détaillée et la sauvegarde durable seront raccordées dans les prochaines phases."
  },
  en: {
    dramaStudio:"Drama Studio",dramaEyebrow:"PIXORA AI · DRAMA STUDIO",dramaTitle:"Drama Studio",
    dramaSubtitle:"Imagine, structure and develop your next series.",dramaNewSeriesAction:"New series",
    dramaSessionNotice:"Projects created here exist in memory only and disappear when you reload. D1 is not connected yet.",
    dramaOverviewTab:"Overview",dramaLibraryTab:"My series",dramaCreateTab:"Create a series",
    dramaSeasonsTab:"Seasons",dramaEpisodesTab:"Episodes",dramaCharactersTab:"Characters",
    dramaScriptsTab:"Scripts",dramaStoryboardsTab:"Storyboards",dramaWorkspaceLabel:"CREATIVE WORKSPACE",
    dramaWelcome:"Your next story starts here.",
    dramaWelcomeBody:"Lay the foundations for your universe, characters and seasons in one dedicated space.",
    dramaStartCreate:"Create a project",dramaOpenLibrary:"Open library",dramaRecentTitle:"Projects in this session",
    dramaViewAll:"View all ↗",dramaEmptyLibraryTitle:"No series yet",
    dramaEmptyLibraryBody:"Your library is ready for its first series.",
    dramaAddFirstSeries:"Create your first series",dramaSeasonsDescription:"Structure how your story evolves.",
    dramaEpisodesDescription:"Plan short-form or long-form episodes.",
    dramaCharactersDescription:"Develop consistent characters.",
    dramaScriptsDescription:"Organize plots, scenes and dialogue.",
    dramaStoryboardsDescription:"Prepare your visual sequences.",
    dramaLibraryTitle:"Series library",
    dramaLibraryDescription:"Series briefs created in this session appear here.",
    dramaFormTitle:"New series",dramaFormDescription:"Define the initial brief for your project.",
    dramaFieldTitle:"Project title",dramaTitlePlaceholder:"e.g. The Quiet Hours",
    dramaFieldGenre:"Genre",dramaChooseOption:"Choose a genre",genreDrama:"Drama",genreRomance:"Romance",
    genreThriller:"Thriller",genreCrime:"Crime",genreHistorical:"Historical",genreFantasy:"Fantasy",
    genreScifi:"Science fiction",genreHorror:"Horror",genreComedy:"Comedy",genreAdventure:"Adventure",
    dramaFieldLanguage:"Primary language",languageFrench:"French",languageEnglish:"English",languageArabic:"Arabic",
    dramaFieldAudience:"Target audience",audienceGeneral:"General audience",audienceFamily:"Family",
    audienceTeen:"Teenagers",audienceAdult:"Adults",dramaFieldCountry:"Country / region",
    dramaCountryPlaceholder:"e.g. Morocco, Quebec, South Korea",dramaFieldCulture:"Cultural context",
    dramaCulturePlaceholder:"Era, social context, customs or important cultural references",
    dramaFieldSeriesFormat:"Series format",seriesFormatMini:"Limited series",seriesFormatLong:"Long-running series",
    dramaFieldSeasons:"Number of seasons",dramaFieldEpisodes:"Episodes per season",
    dramaFieldDuration:"Target episode length",durationShortGroup:"Short episodes",
    durationLongGroup:"Long episodes",duration5:"5 min",duration10:"10 min",duration15:"15 min",
    duration20:"20 min",duration30:"30 min",duration45:"45 min",duration60:"60 min",duration90:"90 min",
    dramaFieldVisualStyle:"Visual style",visualStyleCinematic:"Cinematic",
    visualStyleNaturalistic:"Contemporary naturalism",visualStyleStylized:"Stylized animation",
    visualStyleNoir:"Noir / high contrast",visualStylePeriod:"Period reconstruction",
    dramaFieldIdea:"Initial idea",
    dramaIdeaPlaceholder:"Describe the concept, central conflict or emotion you want to explore.",
    dramaSessionFormNote:"This brief stays in this session only until D1 is integrated.",
    dramaCreateSessionButton:"Add to this session",dramaSessionAdded:"Brief added to this session only.",
    dramaRequiredFields:"Enter a title, country, cultural context and initial idea.",
    dramaMetadataEpisodes:"episodes / season",dramaMetadataSeasons:"seasons",dramaMetadataMinutes:"min / episode",
    dramaOpenSeries:"Open project",dramaSelectedSeries:"Selected project",
    dramaNoSelection:"No project selected",dramaSeasonsTitle:"Season architecture",
    dramaEpisodesTitle:"Episodes",dramaCharactersTitle:"Character Studio",
    dramaScriptsTitle:"Script Studio",dramaStoryboardsTitle:"Storyboard Studio",
    dramaSectionReadyTitle:"Workspace ready to be structured",
    dramaSectionFutureNote:"Detailed editing and durable saving will be connected in upcoming phases."
  },
  ar: {
    dramaStudio:"استوديو الدراما",dramaEyebrow:"PIXORA AI · استوديو الدراما",dramaTitle:"استوديو الدراما",
    dramaSubtitle:"ابتكر مسلسلك القادم ونظّمه وطوّره.",dramaNewSeriesAction:"مسلسل جديد",
    dramaSessionNotice:"المشاريع المنشأة هنا محفوظة في الذاكرة فقط وستختفي عند إعادة التحميل. قاعدة D1 غير متصلة بعد.",
    dramaOverviewTab:"نظرة عامة",dramaLibraryTab:"مسلسلاتي",dramaCreateTab:"إنشاء مسلسل",
    dramaSeasonsTab:"المواسم",dramaEpisodesTab:"الحلقات",dramaCharactersTab:"الشخصيات",
    dramaScriptsTab:"السيناريوهات",dramaStoryboardsTab:"لوحات القصة",dramaWorkspaceLabel:"مساحة إبداعية",
    dramaWelcome:"تبدأ قصتك القادمة من هنا.",
    dramaWelcomeBody:"ضع أسس عالمك وشخصياتك ومواسمك في مساحة مخصصة.",
    dramaStartCreate:"إنشاء مشروع",dramaOpenLibrary:"فتح المكتبة",dramaRecentTitle:"مشاريع هذه الجلسة",
    dramaViewAll:"عرض الكل ↗",dramaEmptyLibraryTitle:"لا توجد مسلسلات بعد",
    dramaEmptyLibraryBody:"مكتبتك جاهزة لاستقبال أول مسلسل.",dramaAddFirstSeries:"أنشئ أول مسلسل",
    dramaSeasonsDescription:"نظّم تطور قصتك.",dramaEpisodesDescription:"خطط للحلقات القصيرة أو الطويلة.",
    dramaCharactersDescription:"طوّر شخصيات متسقة.",dramaScriptsDescription:"نظّم الحبكات والمشاهد والحوار.",
    dramaStoryboardsDescription:"حضّر تسلسلاتك المرئية.",
    dramaLibraryTitle:"مكتبة المسلسلات",dramaLibraryDescription:"تظهر هنا ملخصات المسلسلات المنشأة خلال هذه الجلسة.",
    dramaFormTitle:"مسلسل جديد",dramaFormDescription:"حدّد الملخص الأولي لمشروعك.",
    dramaFieldTitle:"عنوان المشروع",dramaTitlePlaceholder:"مثال: الساعات الهادئة",
    dramaFieldGenre:"النوع",dramaChooseOption:"اختر النوع",genreDrama:"دراما",genreRomance:"رومانسي",
    genreThriller:"تشويق",genreCrime:"بوليسي",genreHistorical:"تاريخي",genreFantasy:"فانتازيا",
    genreScifi:"خيال علمي",genreHorror:"رعب",genreComedy:"كوميديا",genreAdventure:"مغامرات",
    dramaFieldLanguage:"اللغة الرئيسية",languageFrench:"الفرنسية",languageEnglish:"الإنجليزية",languageArabic:"العربية",
    dramaFieldAudience:"الجمهور المستهدف",audienceGeneral:"الجمهور العام",audienceFamily:"عائلي",
    audienceTeen:"المراهقون",audienceAdult:"البالغون",dramaFieldCountry:"البلد / المنطقة",
    dramaCountryPlaceholder:"مثال: المغرب، كيبيك، كوريا الجنوبية",dramaFieldCulture:"السياق الثقافي",
    dramaCulturePlaceholder:"الفترة الزمنية أو السياق الاجتماعي أو العادات أو المراجع الثقافية",
    dramaFieldSeriesFormat:"صيغة المسلسل",seriesFormatMini:"مسلسل قصير",seriesFormatLong:"مسلسل طويل",
    dramaFieldSeasons:"عدد المواسم",dramaFieldEpisodes:"الحلقات في كل موسم",
    dramaFieldDuration:"المدة المستهدفة للحلقة",durationShortGroup:"حلقات قصيرة",
    durationLongGroup:"حلقات طويلة",duration5:"٥ دقائق",duration10:"١٠ دقائق",duration15:"١٥ دقيقة",
    duration20:"٢٠ دقيقة",duration30:"٣٠ دقيقة",duration45:"٤٥ دقيقة",duration60:"٦٠ دقيقة",duration90:"٩٠ دقيقة",
    dramaFieldVisualStyle:"الأسلوب البصري",visualStyleCinematic:"سينمائي",
    visualStyleNaturalistic:"واقعية معاصرة",visualStyleStylized:"رسوم متحركة بأسلوب فني",
    visualStyleNoir:"أسلوب قاتم / تباين قوي",visualStylePeriod:"إعادة بناء حقبة تاريخية",
    dramaFieldIdea:"الفكرة الأولية",
    dramaIdeaPlaceholder:"صف الفكرة أو الصراع الرئيسي أو الشعور الذي تريد استكشافه.",
    dramaSessionFormNote:"سيبقى هذا الملخص في الجلسة الحالية فقط حتى ربط قاعدة D1.",
    dramaCreateSessionButton:"إضافة إلى الجلسة",dramaSessionAdded:"أُضيف الملخص إلى هذه الجلسة فقط.",
    dramaRequiredFields:"أدخل العنوان والبلد والسياق الثقافي والفكرة الأولية.",
    dramaMetadataEpisodes:"حلقات / موسم",dramaMetadataSeasons:"مواسم",dramaMetadataMinutes:"دقيقة / حلقة",
    dramaOpenSeries:"فتح المشروع",dramaSelectedSeries:"المشروع المحدد",
    dramaNoSelection:"لم يتم تحديد مشروع",dramaSeasonsTitle:"بنية المواسم",
    dramaEpisodesTitle:"الحلقات",dramaCharactersTitle:"استوديو الشخصيات",
    dramaScriptsTitle:"استوديو السيناريو",dramaStoryboardsTitle:"استوديو لوحات القصة",
    dramaSectionReadyTitle:"المساحة جاهزة للتنظيم",
    dramaSectionFutureNote:"ستتم إضافة التحرير التفصيلي والحفظ الدائم في المراحل القادمة."
  }
};

const narrativeTranslations = {
  fr: {
    dramaActiveSeriesLabel:"Série active",
    dramaChooseSeries:"Choisir une série avant de modifier son contenu",
    dramaSessionOnlyHint:"Les changements restent temporaires dans cette session.",
    dramaBibleTab:"Bible narrative",
    dramaBibleTitle:"Bible narrative",
    dramaBibleDescription:"Les repères qui assurent la cohérence de votre série.",
    dramaChooseSeriesTitle:"Sélectionnez une série",
    dramaChooseSeriesBody:"Choisissez une série dans le sélecteur avant de modifier sa bible narrative.",
    bibleUniverse:"Univers",
    bibleEra:"Époque",
    bibleMainPlot:"Intrigue principale",
    bibleCulture:"Contexte culturel",
    bibleLocations:"Lieux importants (un par ligne)",
    bibleChronology:"Repères chronologiques",
    bibleRules:"Règles de cohérence (une par ligne)",
    bibleSecrets:"Secrets et révélations (un par ligne)",
    saveBibleSession:"Mettre à jour dans la session",
    bibleUpdated:"Bible narrative mise à jour dans cette session.",
    dramaTimelineTab:"Chronologie",
    dramaTimelineTitle:"Chronologie et événements",
    dramaTimelineDescription:"Ordonnez les moments importants de l'histoire.",
    dramaTimelineSelectHint:"Choisissez une série pour consulter et modifier sa chronologie.",
    dramaTimelineAddTitle:"Ajouter un événement",
    timelineOrder:"Ordre chronologique",
    timelineMarker:"Repère temporel",
    timelineMarkerPlaceholder:"Ex. : Hiver, année 3",
    timelineEventTitle:"Événement",
    timelineImportance:"Importance",
    eventMilestone:"Jalon important",
    eventReveal:"Révélation",
    eventTurningPoint:"Tournant narratif",
    timelineEventDescription:"Description",
    timelineAddButton:"Ajouter à la chronologie",
    timelineUpdateButton:"Mettre à jour l'événement",
    timelineEventsHeading:"Événements",
    timelineOrderHint:"Les événements sont affichés selon leur ordre chronologique.",
    timelineEmpty:"Aucun événement ajouté à cette chronologie.",
    timelineCreated:"Événement ajouté à la session.",
    timelineUpdated:"Événement mis à jour dans la session.",
    timelineDeleted:"Événement supprimé de la session.",
    dramaCharactersSelectHint:"Choisissez une série pour consulter et modifier ses personnages.",
    characterCreateTitle:"Créer un personnage",
    characterEditTitle:"Modifier le personnage",
    characterName:"Nom",
    characterRole:"Rôle",
    roleLead:"Principal",
    roleSupporting:"Secondaire",
    roleAntagonist:"Antagoniste",
    characterPhysical:"Description physique",
    characterPersonality:"Personnalité et psychologie",
    characterBackstory:"Histoire personnelle",
    characterMotivations:"Motivations",
    characterGoals:"Objectifs",
    characterClothing:"Vêtements de référence",
    characterVisualReferences:"Références visuelles",
    characterVisualReferencesPlaceholder:"Notes descriptives ou URL d'une référence",
    characterStoryArc:"Évolution dans la série",
    characterCreateButton:"Ajouter le personnage",
    characterUpdateButton:"Mettre à jour le personnage",
    characterRoster:"Distribution",
    characterRosterHint:"Les identifiants restent stables pendant cette session.",
    characterListEmpty:"Aucun personnage dans cette série.",
    characterCreated:"Personnage ajouté à cette session.",
    characterUpdated:"Personnage mis à jour dans cette session.",
    characterDeleted:"Personnage supprimé; ses relations associées ont également été retirées.",
    relationshipsTitle:"Relations entre personnages",
    relationshipsHint:"Les relations sont liées aux identifiants des personnages de cette série.",
    relationshipSource:"Personnage",
    relationshipKind:"Type de relation",
    relationshipTarget:"Personnage lié",
    relationshipChooseCharacter:"Choisir un personnage",
    relationshipNotes:"Détails",
    relationFamily:"Famille",
    relationFriendship:"Amitié",
    relationLove:"Amour",
    relationRivalry:"Rivalité",
    relationConflict:"Conflit",
    relationAlliance:"Alliance",
    relationBetrayal:"Trahison",
    relationshipAddButton:"Ajouter la relation",
    relationshipUpdateButton:"Mettre à jour la relation",
    relationshipListEmpty:"Aucune relation définie.",
    relationshipCreated:"Relation ajoutée à cette session.",
    relationshipUpdated:"Relation mise à jour dans cette session.",
    relationshipDeleted:"Relation supprimée de cette session.",
    cancelEdit:"Annuler",
    editButton:"Modifier",
    deleteButton:"Supprimer",
    confirmDeleteCharacter:"Supprimer ce personnage et ses relations de la session ?",
    confirmDeleteRelationship:"Supprimer cette relation de la session ?",
    confirmDeleteEvent:"Supprimer cet événement de la session ?",
    relationshipDuplicate:"Cette relation existe déjà.",
    relationshipSelf:"Un personnage ne peut pas être lié à lui-même.",
    sessionOperationError:"Action impossible dans cette session :"
  },
  en: {
    dramaActiveSeriesLabel:"Active series",
    dramaChooseSeries:"Choose a series before editing its content",
    dramaSessionOnlyHint:"Changes are temporary and remain in this session only.",
    dramaBibleTab:"Story Bible",
    dramaBibleTitle:"Story Bible",
    dramaBibleDescription:"The reference points that keep your series consistent.",
    dramaChooseSeriesTitle:"Select a series",
    dramaChooseSeriesBody:"Choose a series from the selector before editing its story bible.",
    bibleUniverse:"Universe",
    bibleEra:"Era",
    bibleMainPlot:"Main plot",
    bibleCulture:"Cultural context",
    bibleLocations:"Important locations (one per line)",
    bibleChronology:"Chronology notes",
    bibleRules:"Consistency rules (one per line)",
    bibleSecrets:"Secrets and reveals (one per line)",
    saveBibleSession:"Update in this session",
    bibleUpdated:"Story bible updated in this session.",
    dramaTimelineTab:"Timeline",
    dramaTimelineTitle:"Timeline and events",
    dramaTimelineDescription:"Arrange the important moments in your story.",
    dramaTimelineSelectHint:"Choose a series to view and edit its timeline.",
    dramaTimelineAddTitle:"Add an event",
    timelineOrder:"Chronological order",
    timelineMarker:"Time marker",
    timelineMarkerPlaceholder:"e.g. Winter, year 3",
    timelineEventTitle:"Event",
    timelineImportance:"Importance",
    eventMilestone:"Milestone",
    eventReveal:"Reveal",
    eventTurningPoint:"Turning point",
    timelineEventDescription:"Description",
    timelineAddButton:"Add to timeline",
    timelineUpdateButton:"Update event",
    timelineEventsHeading:"Events",
    timelineOrderHint:"Events are shown in chronological order.",
    timelineEmpty:"No events have been added to this timeline.",
    timelineCreated:"Event added to this session.",
    timelineUpdated:"Event updated in this session.",
    timelineDeleted:"Event removed from this session.",
    dramaCharactersSelectHint:"Choose a series to view and edit its characters.",
    characterCreateTitle:"Create a character",
    characterEditTitle:"Edit character",
    characterName:"Name",
    characterRole:"Role",
    roleLead:"Lead",
    roleSupporting:"Supporting",
    roleAntagonist:"Antagonist",
    characterPhysical:"Physical description",
    characterPersonality:"Personality and psychology",
    characterBackstory:"Backstory",
    characterMotivations:"Motivations",
    characterGoals:"Goals",
    characterClothing:"Reference clothing",
    characterVisualReferences:"Visual references",
    characterVisualReferencesPlaceholder:"Descriptive notes or a reference URL",
    characterStoryArc:"Series character arc",
    characterCreateButton:"Add character",
    characterUpdateButton:"Update character",
    characterRoster:"Cast",
    characterRosterHint:"Character IDs remain stable during this session.",
    characterListEmpty:"There are no characters in this series yet.",
    characterCreated:"Character added to this session.",
    characterUpdated:"Character updated in this session.",
    characterDeleted:"Character removed; its related relationships were also removed.",
    relationshipsTitle:"Character relationships",
    relationshipsHint:"Relationships reference character IDs within this series.",
    relationshipSource:"Character",
    relationshipKind:"Relationship type",
    relationshipTarget:"Related character",
    relationshipChooseCharacter:"Choose a character",
    relationshipNotes:"Details",
    relationFamily:"Family",
    relationFriendship:"Friendship",
    relationLove:"Love",
    relationRivalry:"Rivalry",
    relationConflict:"Conflict",
    relationAlliance:"Alliance",
    relationBetrayal:"Betrayal",
    relationshipAddButton:"Add relationship",
    relationshipUpdateButton:"Update relationship",
    relationshipListEmpty:"No relationships defined.",
    relationshipCreated:"Relationship added to this session.",
    relationshipUpdated:"Relationship updated in this session.",
    relationshipDeleted:"Relationship removed from this session.",
    cancelEdit:"Cancel",
    editButton:"Edit",
    deleteButton:"Delete",
    confirmDeleteCharacter:"Remove this character and its relationships from the session?",
    confirmDeleteRelationship:"Remove this relationship from the session?",
    confirmDeleteEvent:"Remove this event from the session?",
    relationshipDuplicate:"This relationship already exists.",
    relationshipSelf:"A character cannot have a relationship with itself.",
    sessionOperationError:"Could not complete the session action:"
  },
  ar: {
    dramaActiveSeriesLabel:"المسلسل النشط",
    dramaChooseSeries:"اختر مسلسلًا قبل تعديل محتواه",
    dramaSessionOnlyHint:"التغييرات مؤقتة وتبقى ضمن هذه الجلسة فقط.",
    dramaBibleTab:"دليل القصة",
    dramaBibleTitle:"دليل القصة",
    dramaBibleDescription:"مرجع يحافظ على اتساق عالم المسلسل.",
    dramaChooseSeriesTitle:"اختر مسلسلًا",
    dramaChooseSeriesBody:"اختر مسلسلًا من القائمة قبل تعديل دليل القصة.",
    bibleUniverse:"العالم",
    bibleEra:"الفترة الزمنية",
    bibleMainPlot:"الحبكة الرئيسية",
    bibleCulture:"السياق الثقافي",
    bibleLocations:"أماكن مهمة (مكان واحد في كل سطر)",
    bibleChronology:"ملاحظات التسلسل الزمني",
    bibleRules:"قواعد الاتساق (قاعدة في كل سطر)",
    bibleSecrets:"الأسرار والكشف عنها (عنصر في كل سطر)",
    saveBibleSession:"تحديث ضمن الجلسة",
    bibleUpdated:"تم تحديث دليل القصة ضمن هذه الجلسة.",
    dramaTimelineTab:"الخط الزمني",
    dramaTimelineTitle:"الخط الزمني والأحداث",
    dramaTimelineDescription:"رتّب اللحظات المهمة في قصتك.",
    dramaTimelineSelectHint:"اختر مسلسلًا لعرض خطه الزمني وتعديله.",
    dramaTimelineAddTitle:"إضافة حدث",
    timelineOrder:"الترتيب الزمني",
    timelineMarker:"علامة زمنية",
    timelineMarkerPlaceholder:"مثال: الشتاء، السنة الثالثة",
    timelineEventTitle:"الحدث",
    timelineImportance:"الأهمية",
    eventMilestone:"محطة مهمة",
    eventReveal:"كشف سر",
    eventTurningPoint:"نقطة تحول",
    timelineEventDescription:"الوصف",
    timelineAddButton:"إضافة إلى الخط الزمني",
    timelineUpdateButton:"تحديث الحدث",
    timelineEventsHeading:"الأحداث",
    timelineOrderHint:"تُعرض الأحداث وفق ترتيبها الزمني.",
    timelineEmpty:"لم تتم إضافة أحداث إلى هذا الخط الزمني.",
    timelineCreated:"تمت إضافة الحدث إلى هذه الجلسة.",
    timelineUpdated:"تم تحديث الحدث ضمن هذه الجلسة.",
    timelineDeleted:"تم حذف الحدث من هذه الجلسة.",
    dramaCharactersSelectHint:"اختر مسلسلًا لعرض شخصياته وتعديلها.",
    characterCreateTitle:"إنشاء شخصية",
    characterEditTitle:"تعديل الشخصية",
    characterName:"الاسم",
    characterRole:"الدور",
    roleLead:"رئيسية",
    roleSupporting:"ثانوية",
    roleAntagonist:"خصم",
    characterPhysical:"الوصف الجسدي",
    characterPersonality:"الشخصية والحالة النفسية",
    characterBackstory:"الخلفية الشخصية",
    characterMotivations:"الدوافع",
    characterGoals:"الأهداف",
    characterClothing:"الملابس المرجعية",
    characterVisualReferences:"المراجع البصرية",
    characterVisualReferencesPlaceholder:"ملاحظات وصفية أو رابط مرجعي",
    characterStoryArc:"تطور الشخصية في المسلسل",
    characterCreateButton:"إضافة الشخصية",
    characterUpdateButton:"تحديث الشخصية",
    characterRoster:"طاقم الشخصيات",
    characterRosterHint:"تبقى معرفات الشخصيات ثابتة خلال هذه الجلسة.",
    characterListEmpty:"لا توجد شخصيات في هذا المسلسل بعد.",
    characterCreated:"تمت إضافة الشخصية إلى هذه الجلسة.",
    characterUpdated:"تم تحديث الشخصية ضمن هذه الجلسة.",
    characterDeleted:"تم حذف الشخصية وعلاقاتها المرتبطة من الجلسة.",
    relationshipsTitle:"العلاقات بين الشخصيات",
    relationshipsHint:"ترتبط العلاقات بمعرفات الشخصيات في هذا المسلسل.",
    relationshipSource:"الشخصية",
    relationshipKind:"نوع العلاقة",
    relationshipTarget:"الشخصية المرتبطة",
    relationshipChooseCharacter:"اختر شخصية",
    relationshipNotes:"تفاصيل",
    relationFamily:"عائلية",
    relationFriendship:"صداقة",
    relationLove:"حب",
    relationRivalry:"تنافس",
    relationConflict:"صراع",
    relationAlliance:"تحالف",
    relationBetrayal:"خيانة",
    relationshipAddButton:"إضافة العلاقة",
    relationshipUpdateButton:"تحديث العلاقة",
    relationshipListEmpty:"لم يتم تحديد علاقات.",
    relationshipCreated:"تمت إضافة العلاقة إلى هذه الجلسة.",
    relationshipUpdated:"تم تحديث العلاقة ضمن هذه الجلسة.",
    relationshipDeleted:"تم حذف العلاقة من هذه الجلسة.",
    cancelEdit:"إلغاء",
    editButton:"تعديل",
    deleteButton:"حذف",
    confirmDeleteCharacter:"هل تريد حذف هذه الشخصية وعلاقاتها من الجلسة؟",
    confirmDeleteRelationship:"هل تريد حذف هذه العلاقة من الجلسة؟",
    confirmDeleteEvent:"هل تريد حذف هذا الحدث من الجلسة؟",
    relationshipDuplicate:"هذه العلاقة موجودة بالفعل.",
    relationshipSelf:"لا يمكن للشخصية أن ترتبط بنفسها.",
    sessionOperationError:"تعذر تنفيذ الإجراء ضمن الجلسة:"
  }
};

const phase4Translations = {
  fr: {
    seasonsWorkspaceDescription:"Définissez l'arc narratif de chaque saison.",selectSeriesForSeasons:"Choisissez une série pour gérer ses saisons.",
    seasonCreateTitle:"Ajouter une saison",seasonNumber:"Numéro",seasonEpisodeCount:"Nombre d'épisodes prévu",seasonTitle:"Titre",
    seasonSummary:"Résumé",seasonGoals:"Objectifs narratifs",seasonMainPlot:"Intrigue principale",
    seasonSubplots:"Intrigues secondaires (une par ligne)",seasonReveals:"Révélations importantes (une par ligne)",
    seasonOpening:"Début de saison",seasonConclusion:"Conclusion de saison",
    seasonCarryForward:"À transmettre à la saison suivante (un par ligne)",seasonCreateButton:"Ajouter la saison",
    seasonUpdateButton:"Mettre à jour la saison",seasonsListHeading:"Saisons de la série",seasonListEmpty:"Aucune saison créée.",
    seasonCreated:"Saison ajoutée à cette session.",seasonUpdated:"Saison mise à jour dans cette session.",
    seasonDeleted:"Saison supprimée de cette session.",seasonDeleteConfirm:"Supprimer cette saison ?",
    seasonCascadeConfirm:"Cette saison contient {count} épisode(s). Supprimer la saison et tout son contenu ?",
    seasonDependencyError:"La saison contient {count} épisode(s). Supprimez-les explicitement avant de supprimer la saison.",
    episodesWorkspaceDescription:"Développez les arcs et les conséquences de chaque épisode.",
    selectSeriesForEpisodes:"Choisissez une série pour gérer ses épisodes.",episodeSeason:"Saison active",
    createSeasonFirst:"Créez ou sélectionnez une saison avant d'ajouter un épisode.",openSeasonManager:"Ouvrir les saisons",
    episodeCreateTitle:"Ajouter un épisode",episodeNumber:"Numéro",episodeStatus:"État",statusDraft:"Brouillon",
    statusInProgress:"En cours",statusCompleted:"Terminé",statusRevision:"À réviser",episodeTitle:"Titre",
    episodeSummary:"Résumé général",episodeObjective:"Objectif narratif",episodeMainPlot:"Intrigue principale",
    episodeSubplots:"Intrigues secondaires (une par ligne)",episodeCharacters:"Personnages présents",
    episodeOpening:"Situation initiale",episodeInciting:"Événement déclencheur",episodeConflict:"Conflit central",
    episodeClimax:"Point culminant",episodeConclusion:"Conclusion",episodeConsequences:"Conséquences pour la suite",
    episodeTimelineEvents:"Événements chronologiques liés",episodeCreateButton:"Ajouter l'épisode",
    episodeUpdateButton:"Mettre à jour l'épisode",episodesListHeading:"Épisodes de la saison",episodeListEmpty:"Aucun épisode créé.",
    episodeCreated:"Épisode ajouté à cette session.",episodeUpdated:"Épisode mis à jour dans cette session.",
    episodeDeleted:"Épisode supprimé de cette session.",episodeDeleteConfirm:"Supprimer cet épisode et ses actes, scènes et dialogues ?",
    narrativePrepTitle:"Préparer le contexte narratif",narrativePrepDescription:"Structure les données pour un futur fournisseur texte; aucun appel IA n'est effectué.",
    prepareContextButton:"Préparer le contexte (sans génération IA)",contextPrepared:"Contexte prêt : {episodes} épisode(s) antérieur(s), {characters} personnage(s), {events} événement(s). Aucun appel IA n'a été effectué.",
    contextPrepareError:"Impossible de préparer le contexte :",
    continuityTab:"Continuité",continuityTitle:"Vérification de continuité",
    continuityDescription:"Détecte les conflits structurels dans la chronologie, les personnages, les lieux, les secrets et les relations.",
    selectSeriesForContinuity:"Choisissez une série pour lancer les contrôles.",
    continuityLimits:"Les contrôles sont déterministes et utilisent les identifiants/repères saisis. Ils n'interprètent pas le texte libre par IA et ne corrigent rien automatiquement.",
    runContinuityCheck:"Vérifier la continuité",continuityNoIssues:"Aucun problème détecté par les contrôles structurels.",
    continuityCompleted:"Vérification terminée.",continuityLevelError:"Erreur",continuityLevelWarning:"Avertissement",
    continuityLevelInfo:"Information",openRelatedItem:"Ouvrir l'élément",continuityIssueSummary:"{errors} erreur(s), {warnings} avertissement(s), {infos} information(s).",
    continuitySeasonCount:"La saison {number} dépasse le nombre d'épisodes prévu.",
    continuityUnknownCharacter:"L'élément fait référence à un personnage absent de cette série.",
    continuityUnknownTimeline:"L'élément fait référence à un événement chronologique introuvable.",
    continuityUnknownSpeaker:"La réplique référence un personnage absent ou non défini dans cette scène.",
    continuityUnknownSecret:"L'élément fait référence à un plan de révélation introuvable.",
    continuityUnknownRelationship:"L'élément fait référence à une relation introuvable.",
    continuityRelationshipParticipants:"La relation est utilisée sans que ses deux personnages soient présents.",
    continuityUnlistedLocation:"Le lieu « {value} » n'est pas répertorié dans la bible narrative.",
    continuityMissingSecretEvent:"Le plan de révélation de « {value} » référence un événement supprimé.",
    continuitySecretUnverifiable:"Impossible de vérifier le moment de révélation de « {value} » sans événement lié à la scène.",
    continuityPrematureSecret:"Le secret « {value} » est révélé avant son repère chronologique prévu.",
    continuityMissingDeathEvent:"Le décès de « {value} » référence un événement supprimé.",
    continuityDeathUnverifiable:"La présence de « {value} » ne peut pas être vérifiée sans repère chronologique dans la scène.",
    continuityPosthumous:"« {value} » apparaît après son décès enregistré sans explication de continuité.",
    continuityPosthumousExplained:"Une explication est enregistrée pour la présence de « {value} » après son décès.",
    continuityChronologyReversal:"Un épisode ou une scène ultérieur référence un événement chronologique antérieur.",
    continuityRelationshipReversal:"Une relation reprend après une rupture ou une trahison sans explication enregistrée.",
    continuityRelationshipExplained:"Une explication est enregistrée pour cette évolution de relation.",
    continuityNoLocations:"La bible ne contient aucun lieu de référence; les lieux des scènes ne peuvent pas être comparés.",
    continuityNoSeasons:"Aucune saison n'a été ajoutée à cette série.",continuityNoEpisodes:"Aucun épisode n'a été ajouté à cette série.",
    scriptEngineDescription:"Organisez les actes, les scènes, les actions et les dialogues.",
    createEpisodeFirst:"Créez ou sélectionnez un épisode avant de le découper.",openEpisodeManager:"Ouvrir les épisodes",
    activeEpisode:"Épisode actif",actCreateTitle:"Ajouter un acte",actNumber:"Ordre de l'acte",actTitle:"Titre de l'acte",
    actSummary:"Résumé de l'acte",actCreateButton:"Ajouter l'acte",actUpdateButton:"Mettre à jour l'acte",
    actsListTitle:"Actes de l'épisode",reorderHint:"Utilisez les flèches pour réordonner.",actListEmpty:"Aucun acte créé.",
    actCreated:"Acte ajouté à cette session.",actUpdated:"Acte mis à jour dans cette session.",actDeleted:"Acte supprimé de cette session.",
    actDeleteConfirm:"Supprimer cet acte ?",actCascadeConfirm:"Cet acte contient {count} scène(s). Supprimer l'acte et ses scènes/dialogues ?",
    actDependencyError:"L'acte contient {count} scène(s). Supprimez-les explicitement avant de supprimer l'acte.",
    moveUp:"Monter",moveDown:"Descendre",selectAct:"Choisir cet acte",orderUpdated:"Ordre mis à jour.",
    sceneEngineTitle:"Scènes de l'acte",sceneEntityNote:"Personnages, relations, événements et secrets sont liés par identifiant.",
    sceneCreateTitle:"Ajouter une scène",sceneAct:"Acte",sceneNumber:"Ordre de la scène",sceneTitle:"Titre",
    sceneDescription:"Description de la scène",sceneLocation:"Lieu (doit correspondre à la bible)",
    sceneTimeMarker:"Moment / période",sceneCharacters:"Personnages présents",sceneObjective:"Objectif dramatique",
    sceneConflict:"Conflit",sceneEmotion:"Émotion dominante",sceneActions:"Actions principales",sceneStaging:"Mise en scène",
    sceneTransition:"Transition suivante",sceneRevealedSecrets:"Secrets révélés dans cette scène",
    sceneRelationships:"Relations concernées",sceneRelationshipState:"État de ces relations",
    relationStateActive:"Active",relationStateStrained:"Fragilisée",relationStateEnded:"Terminée",
    relationStateBetrayed:"Trahie",relationStateRestored:"Rétablie",
    sceneContinuityNote:"Explication de continuité (si nécessaire)",sceneCreateButton:"Ajouter la scène",
    sceneUpdateButton:"Mettre à jour la scène",sceneListTitle:"Scènes",sceneListEmpty:"Aucune scène dans cet acte.",
    sceneCreated:"Scène ajoutée à cette session.",sceneUpdated:"Scène mise à jour dans cette session.",
    sceneDeleted:"Scène supprimée de cette session.",sceneDeleteConfirm:"Supprimer cette scène et ses dialogues ?",
    selectScene:"Choisir cette scène",dialogueEditorTitle:"Dialogues de la scène sélectionnée",
    dialogueCharacterConstraint:"Les répliques utilisent uniquement les personnages définis et présents dans la scène.",
    selectSceneForDialogues:"Sélectionnez une scène pour écrire ses dialogues.",dialogueCreateTitle:"Ajouter une réplique",
    dialogueOrder:"Ordre de parole",dialogueSpeaker:"Personnage",dialogueText:"Texte",
    dialogueEmotion:"Émotion / intention",dialogueDelivery:"Indication de jeu (facultative)",
    dialogueCreateButton:"Ajouter la réplique",dialogueUpdateButton:"Mettre à jour la réplique",
    dialogueListEmpty:"Aucune réplique dans cette scène.",dialogueCreated:"Réplique ajoutée à cette session.",
    dialogueUpdated:"Réplique mise à jour dans cette session.",dialogueDeleted:"Réplique supprimée de cette session.",
    dialogueDeleteConfirm:"Supprimer cette réplique ?",selectCharacter:"Choisir un personnage",
    characterDeathEvent:"Événement de décès (facultatif)",characterInUse:"Ce personnage est référencé par {count} élément(s) narratif(s). Retirez ou modifiez ces références avant de le supprimer.",
    secretPlanTitle:"Planifier une révélation",secretPlanDescription:"Associez un secret de la bible à un événement chronologique pour vérifier le moment de sa révélation.",
    secretPlanSecret:"Secret",secretPlanEvent:"Événement de révélation",createSecretPlanButton:"Planifier la révélation",
    secretPlanEmpty:"Aucune révélation planifiée.",secretPlanCreated:"Révélation planifiée dans cette session.",
    secretPlanDeleted:"Plan de révélation supprimé.",secretPlanUpdated:"Plan de révélation mis à jour.",
    secretPlanDeleteConfirm:"Supprimer ce plan de révélation ?",
    secretPlanInUse:"Ce plan est référencé par {count} scène(s). Retirez d'abord ces références.",
    updateSecretPlanButton:"Mettre à jour la révélation",timelineEventInUse:"Cet événement est utilisé par {count} élément(s) narratif(s). Retirez d'abord ces références.",
    duplicateNumber:"Ce numéro est déjà utilisé dans cet élément.",
    secretPlanNeedBibleSecret:"Enregistrez d'abord ce secret dans la bible narrative.",
    secretPlanNeedTimelineEvent:"Ajoutez d'abord un événement à la chronologie.",
    secretPlanDuplicate:"Ce secret possède déjà un plan de révélation.",
    scriptNoSeason:"Aucune saison disponible.",scriptNoEpisode:"Aucun épisode disponible."
  },
  en: {
    seasonsWorkspaceDescription:"Define the narrative arc for each season.",selectSeriesForSeasons:"Choose a series to manage its seasons.",
    seasonCreateTitle:"Add a season",seasonNumber:"Number",seasonEpisodeCount:"Planned episode count",seasonTitle:"Title",
    seasonSummary:"Summary",seasonGoals:"Narrative goals",seasonMainPlot:"Main plot",
    seasonSubplots:"Subplots (one per line)",seasonReveals:"Important reveals (one per line)",
    seasonOpening:"Season opening",seasonConclusion:"Season conclusion",
    seasonCarryForward:"Carry forward to the next season (one per line)",seasonCreateButton:"Add season",
    seasonUpdateButton:"Update season",seasonsListHeading:"Series seasons",seasonListEmpty:"No seasons created.",
    seasonCreated:"Season added to this session.",seasonUpdated:"Season updated in this session.",seasonDeleted:"Season removed from this session.",
    seasonDeleteConfirm:"Delete this season?",seasonCascadeConfirm:"This season contains {count} episode(s). Delete the season and all its content?",
    seasonDependencyError:"The season contains {count} episode(s). Explicitly remove them before deleting the season.",
    episodesWorkspaceDescription:"Develop the arcs and consequences of each episode.",
    selectSeriesForEpisodes:"Choose a series to manage its episodes.",episodeSeason:"Active season",
    createSeasonFirst:"Create or select a season before adding an episode.",openSeasonManager:"Open seasons",
    episodeCreateTitle:"Add an episode",episodeNumber:"Number",episodeStatus:"Status",statusDraft:"Draft",
    statusInProgress:"In progress",statusCompleted:"Complete",statusRevision:"Needs revision",episodeTitle:"Title",
    episodeSummary:"General summary",episodeObjective:"Narrative objective",episodeMainPlot:"Main plot",
    episodeSubplots:"Subplots (one per line)",episodeCharacters:"Characters present",
    episodeOpening:"Opening situation",episodeInciting:"Inciting incident",episodeConflict:"Central conflict",
    episodeClimax:"Climax",episodeConclusion:"Conclusion",episodeConsequences:"Consequences for what follows",
    episodeTimelineEvents:"Linked timeline events",episodeCreateButton:"Add episode",
    episodeUpdateButton:"Update episode",episodesListHeading:"Season episodes",episodeListEmpty:"No episodes created.",
    episodeCreated:"Episode added to this session.",episodeUpdated:"Episode updated in this session.",
    episodeDeleted:"Episode removed from this session.",episodeDeleteConfirm:"Delete this episode and its acts, scenes, and dialogue?",
    narrativePrepTitle:"Prepare narrative context",narrativePrepDescription:"Structures data for a future text provider; no AI request is made.",
    prepareContextButton:"Prepare context (no AI generation)",contextPrepared:"Context ready: {episodes} previous episode(s), {characters} character(s), {events} event(s). No AI request was made.",
    contextPrepareError:"Could not prepare context:",
    continuityTab:"Continuity",continuityTitle:"Continuity check",
    continuityDescription:"Detect structural conflicts in chronology, characters, locations, secrets, and relationships.",
    selectSeriesForContinuity:"Choose a series to run its checks.",
    continuityLimits:"Checks are deterministic and use entered IDs and timeline markers. They do not interpret free text with AI and never make automatic corrections.",
    runContinuityCheck:"Check continuity",continuityNoIssues:"No issues were found by the structural checks.",
    continuityCompleted:"Continuity check complete.",continuityLevelError:"Error",continuityLevelWarning:"Warning",
    continuityLevelInfo:"Information",openRelatedItem:"Open item",continuityIssueSummary:"{errors} error(s), {warnings} warning(s), {infos} information item(s).",
    continuitySeasonCount:"Season {number} exceeds its planned episode count.",
    continuityUnknownCharacter:"This item references a character not defined in this series.",
    continuityUnknownTimeline:"This item references a missing timeline event.",
    continuityUnknownSpeaker:"The dialogue references a character who is missing or undefined in this scene.",
    continuityUnknownSecret:"This item references a missing secret reveal plan.",
    continuityUnknownRelationship:"This item references a missing relationship.",
    continuityRelationshipParticipants:"The relationship is used without both characters present.",
    continuityUnlistedLocation:"Location “{value}” is not listed in the story bible.",
    continuityMissingSecretEvent:"The reveal plan for “{value}” references a deleted event.",
    continuitySecretUnverifiable:"Cannot check when “{value}” is revealed without a timeline event linked to the scene.",
    continuityPrematureSecret:"Secret “{value}” is revealed before its planned timeline marker.",
    continuityMissingDeathEvent:"The death record for “{value}” references a deleted event.",
    continuityDeathUnverifiable:"Cannot check “{value}” appearing without a timeline marker on the scene.",
    continuityPosthumous:"“{value}” appears after their recorded death without a continuity explanation.",
    continuityPosthumousExplained:"An explanation is recorded for “{value}” appearing after their death.",
    continuityChronologyReversal:"A later episode or scene references an earlier timeline event.",
    continuityRelationshipReversal:"A relationship resumes after ending or betrayal without a recorded explanation.",
    continuityRelationshipExplained:"An explanation is recorded for this relationship change.",
    continuityNoLocations:"The story bible has no canonical locations, so scene locations cannot be compared.",
    continuityNoSeasons:"No seasons have been added to this series yet.",continuityNoEpisodes:"No episodes have been added to this series yet.",
    scriptEngineDescription:"Organize acts, scenes, actions, and dialogue.",
    createEpisodeFirst:"Create or select an episode before breaking it down.",openEpisodeManager:"Open episodes",
    activeEpisode:"Active episode",actCreateTitle:"Add an act",actNumber:"Act order",actTitle:"Act title",
    actSummary:"Act summary",actCreateButton:"Add act",actUpdateButton:"Update act",
    actsListTitle:"Episode acts",reorderHint:"Use the arrows to reorder.",actListEmpty:"No acts created.",
    actCreated:"Act added to this session.",actUpdated:"Act updated in this session.",actDeleted:"Act removed from this session.",
    actDeleteConfirm:"Delete this act?",actCascadeConfirm:"This act contains {count} scene(s). Delete the act and its scenes/dialogue?",
    actDependencyError:"The act contains {count} scene(s). Explicitly remove them before deleting the act.",
    moveUp:"Move up",moveDown:"Move down",selectAct:"Select this act",orderUpdated:"Order updated.",
    sceneEngineTitle:"Scenes in this act",sceneEntityNote:"Characters, relationships, events, and secrets are linked by ID.",
    sceneCreateTitle:"Add a scene",sceneAct:"Act",sceneNumber:"Scene order",sceneTitle:"Title",
    sceneDescription:"Scene description",sceneLocation:"Location (should match the bible)",
    sceneTimeMarker:"Time / period",sceneCharacters:"Characters present",sceneObjective:"Dramatic objective",
    sceneConflict:"Conflict",sceneEmotion:"Dominant emotion",sceneActions:"Main actions",sceneStaging:"Staging",
    sceneTransition:"Transition to next scene",sceneRevealedSecrets:"Secrets revealed in this scene",
    sceneRelationships:"Relationships involved",sceneRelationshipState:"State of these relationships",
    relationStateActive:"Active",relationStateStrained:"Strained",relationStateEnded:"Ended",
    relationStateBetrayed:"Betrayed",relationStateRestored:"Restored",
    sceneContinuityNote:"Continuity explanation (if needed)",sceneCreateButton:"Add scene",
    sceneUpdateButton:"Update scene",sceneListTitle:"Scenes",sceneListEmpty:"No scenes in this act.",
    sceneCreated:"Scene added to this session.",sceneUpdated:"Scene updated in this session.",
    sceneDeleted:"Scene removed from this session.",sceneDeleteConfirm:"Delete this scene and its dialogue?",
    selectScene:"Select this scene",dialogueEditorTitle:"Dialogue for selected scene",
    dialogueCharacterConstraint:"Dialogue uses only defined characters who are present in the scene.",
    selectSceneForDialogues:"Select a scene to edit its dialogue.",dialogueCreateTitle:"Add a line",
    dialogueOrder:"Speaking order",dialogueSpeaker:"Character",dialogueText:"Text",
    dialogueEmotion:"Emotion / intent",dialogueDelivery:"Performance direction (optional)",
    dialogueCreateButton:"Add line",dialogueUpdateButton:"Update line",
    dialogueListEmpty:"No dialogue lines in this scene.",dialogueCreated:"Dialogue added to this session.",
    dialogueUpdated:"Dialogue updated in this session.",dialogueDeleted:"Dialogue removed from this session.",
    dialogueDeleteConfirm:"Delete this line?",selectCharacter:"Choose a character",
    characterDeathEvent:"Death event (optional)",characterInUse:"This character is referenced by {count} narrative item(s). Remove or update those references before deleting the character.",
    secretPlanTitle:"Schedule a reveal",secretPlanDescription:"Link a story bible secret to a timeline event to check its reveal timing.",
    secretPlanSecret:"Secret",secretPlanEvent:"Reveal event",createSecretPlanButton:"Schedule reveal",
    secretPlanEmpty:"No reveals scheduled.",secretPlanCreated:"Reveal scheduled in this session.",
    secretPlanDeleted:"Reveal plan removed.",secretPlanUpdated:"Reveal plan updated.",
    secretPlanDeleteConfirm:"Delete this reveal plan?",
    secretPlanInUse:"This plan is referenced by {count} scene(s). Remove those references first.",
    updateSecretPlanButton:"Update reveal plan",timelineEventInUse:"This event is referenced by {count} narrative item(s). Remove those references first.",
    duplicateNumber:"That number is already used in this item.",
    secretPlanNeedBibleSecret:"Add this secret to the story bible first.",
    secretPlanNeedTimelineEvent:"Add a timeline event first.",secretPlanDuplicate:"This secret already has a reveal plan.",
    scriptNoSeason:"No seasons available.",scriptNoEpisode:"No episodes available."
  },
  ar: {
    seasonsWorkspaceDescription:"حدّد المسار السردي لكل موسم.",selectSeriesForSeasons:"اختر مسلسلًا لإدارة مواسمه.",
    seasonCreateTitle:"إضافة موسم",seasonNumber:"الرقم",seasonEpisodeCount:"عدد الحلقات المخطط",seasonTitle:"العنوان",
    seasonSummary:"الملخص",seasonGoals:"الأهداف السردية",seasonMainPlot:"الحبكة الرئيسية",
    seasonSubplots:"الحبكات الفرعية (واحدة في كل سطر)",seasonReveals:"الكشوف المهمة (واحدة في كل سطر)",
    seasonOpening:"بداية الموسم",seasonConclusion:"خاتمة الموسم",
    seasonCarryForward:"ما ينتقل إلى الموسم التالي (عنصر في كل سطر)",seasonCreateButton:"إضافة الموسم",
    seasonUpdateButton:"تحديث الموسم",seasonsListHeading:"مواسم المسلسل",seasonListEmpty:"لم يتم إنشاء مواسم.",
    seasonCreated:"تمت إضافة الموسم إلى الجلسة.",seasonUpdated:"تم تحديث الموسم ضمن الجلسة.",seasonDeleted:"تم حذف الموسم من الجلسة.",
    seasonDeleteConfirm:"هل تريد حذف هذا الموسم؟",seasonCascadeConfirm:"يحتوي هذا الموسم على {count} حلقة. هل تريد حذف الموسم وكل محتواه؟",
    seasonDependencyError:"يحتوي الموسم على {count} حلقة. احذفها صراحة قبل حذف الموسم.",
    episodesWorkspaceDescription:"طوّر مسارات كل حلقة ونتائجها.",selectSeriesForEpisodes:"اختر مسلسلًا لإدارة حلقاته.",
    episodeSeason:"الموسم النشط",createSeasonFirst:"أنشئ موسمًا أو اختره قبل إضافة حلقة.",openSeasonManager:"فتح المواسم",
    episodeCreateTitle:"إضافة حلقة",episodeNumber:"الرقم",episodeStatus:"الحالة",statusDraft:"مسودة",
    statusInProgress:"قيد العمل",statusCompleted:"مكتملة",statusRevision:"تحتاج إلى مراجعة",episodeTitle:"العنوان",
    episodeSummary:"الملخص العام",episodeObjective:"الهدف السردي",episodeMainPlot:"الحبكة الرئيسية",
    episodeSubplots:"الحبكات الفرعية (واحدة في كل سطر)",episodeCharacters:"الشخصيات الحاضرة",
    episodeOpening:"الوضع الأولي",episodeInciting:"الحدث المحفّز",episodeConflict:"الصراع المركزي",
    episodeClimax:"الذروة",episodeConclusion:"الخاتمة",episodeConsequences:"النتائج اللاحقة",
    episodeTimelineEvents:"أحداث الخط الزمني المرتبطة",episodeCreateButton:"إضافة الحلقة",
    episodeUpdateButton:"تحديث الحلقة",episodesListHeading:"حلقات الموسم",episodeListEmpty:"لم يتم إنشاء حلقات.",
    episodeCreated:"تمت إضافة الحلقة إلى الجلسة.",episodeUpdated:"تم تحديث الحلقة ضمن الجلسة.",
    episodeDeleted:"تم حذف الحلقة من الجلسة.",episodeDeleteConfirm:"هل تريد حذف الحلقة وأفعالها ومشاهدها وحوارها؟",
    narrativePrepTitle:"إعداد السياق السردي",narrativePrepDescription:"ينظّم البيانات لمزوّد نص مستقبلي؛ لا يتم إرسال طلب إلى الذكاء الاصطناعي.",
    prepareContextButton:"إعداد السياق (دون توليد)",contextPrepared:"السياق جاهز: {episodes} حلقات سابقة، {characters} شخصيات، {events} أحداث. لم يتم إرسال طلب ذكاء اصطناعي.",
    contextPrepareError:"تعذر إعداد السياق:",
    continuityTab:"الاستمرارية",continuityTitle:"فحص الاستمرارية",
    continuityDescription:"يكشف التعارضات البنيوية في التسلسل الزمني والشخصيات والأماكن والأسرار والعلاقات.",
    selectSeriesForContinuity:"اختر مسلسلًا لإجراء الفحوصات.",
    continuityLimits:"الفحوصات حتمية وتعتمد على المعرفات والعلامات الزمنية المدخلة. لا تفسر النص الحر بالذكاء الاصطناعي ولا تصحح البيانات تلقائيًا.",
    runContinuityCheck:"فحص الاستمرارية",continuityNoIssues:"لم تكشف الفحوصات البنيوية عن مشكلات.",
    continuityCompleted:"اكتمل فحص الاستمرارية.",continuityLevelError:"خطأ",continuityLevelWarning:"تحذير",
    continuityLevelInfo:"معلومة",openRelatedItem:"فتح العنصر",continuityIssueSummary:"{errors} أخطاء، {warnings} تحذيرات، {infos} معلومات.",
    continuitySeasonCount:"يتجاوز الموسم {number} عدد الحلقات المخطط.",
    continuityUnknownCharacter:"يشير هذا العنصر إلى شخصية غير معرّفة في المسلسل.",
    continuityUnknownTimeline:"يشير هذا العنصر إلى حدث زمني غير موجود.",
    continuityUnknownSpeaker:"تشير الجملة إلى شخصية غير معرّفة أو غير حاضرة في المشهد.",
    continuityUnknownSecret:"يشير هذا العنصر إلى خطة كشف سر غير موجودة.",
    continuityUnknownRelationship:"يشير هذا العنصر إلى علاقة غير موجودة.",
    continuityRelationshipParticipants:"استُخدمت العلاقة دون حضور الشخصيتين.",
    continuityUnlistedLocation:"المكان «{value}» غير مدرج في دليل القصة.",
    continuityMissingSecretEvent:"تشير خطة كشف «{value}» إلى حدث محذوف.",
    continuitySecretUnverifiable:"يتعذر التحقق من توقيت كشف «{value}» دون حدث زمني مرتبط بالمشهد.",
    continuityPrematureSecret:"كُشف السر «{value}» قبل العلامة الزمنية المخطط لها.",
    continuityMissingDeathEvent:"يشير سجل وفاة «{value}» إلى حدث محذوف.",
    continuityDeathUnverifiable:"يتعذر التحقق من ظهور «{value}» دون علامة زمنية للمشهد.",
    continuityPosthumous:"تظهر «{value}» بعد الوفاة المسجلة دون تفسير للاستمرارية.",
    continuityPosthumousExplained:"تم تسجيل تفسير لظهور «{value}» بعد الوفاة.",
    continuityChronologyReversal:"يشير مشهد أو حلقة لاحقة إلى حدث زمني أسبق.",
    continuityRelationshipReversal:"عادت العلاقة بعد انتهائها أو الخيانة دون تفسير مسجل.",
    continuityRelationshipExplained:"تم تسجيل تفسير لهذا التغيير في العلاقة.",
    continuityNoLocations:"لا يحتوي دليل القصة على أماكن مرجعية لمقارنتها بأماكن المشاهد.",
    continuityNoSeasons:"لم تتم إضافة مواسم إلى هذا المسلسل.",continuityNoEpisodes:"لم تتم إضافة حلقات إلى هذا المسلسل.",
    scriptEngineDescription:"نظّم الأفعال والمشاهد والحركة والحوار.",createEpisodeFirst:"أنشئ حلقة أو اخترها قبل تقسيمها.",
    openEpisodeManager:"فتح الحلقات",activeEpisode:"الحلقة النشطة",actCreateTitle:"إضافة فصل",
    actNumber:"ترتيب الفصل",actTitle:"عنوان الفصل",actSummary:"ملخص الفصل",actCreateButton:"إضافة الفصل",
    actUpdateButton:"تحديث الفصل",actsListTitle:"فصول الحلقة",reorderHint:"استخدم الأسهم لإعادة الترتيب.",
    actListEmpty:"لم تتم إضافة فصول.",actCreated:"تمت إضافة الفصل إلى الجلسة.",actUpdated:"تم تحديث الفصل.",
    actDeleted:"تم حذف الفصل.",actDeleteConfirm:"هل تريد حذف هذا الفصل؟",
    actCascadeConfirm:"يحتوي الفصل على {count} مشاهد. هل تريد حذف الفصل ومشاهده وحواره؟",
    actDependencyError:"يحتوي الفصل على {count} مشاهد. احذفها صراحة قبل حذف الفصل.",
    moveUp:"تحريك لأعلى",moveDown:"تحريك لأسفل",selectAct:"اختيار هذا الفصل",orderUpdated:"تم تحديث الترتيب.",
    sceneEngineTitle:"مشاهد الفصل",sceneEntityNote:"ترتبط الشخصيات والعلاقات والأحداث والأسرار بمعرفاتها.",
    sceneCreateTitle:"إضافة مشهد",sceneAct:"الفصل",sceneNumber:"ترتيب المشهد",sceneTitle:"العنوان",
    sceneDescription:"وصف المشهد",sceneLocation:"المكان (ينبغي أن يطابق دليل القصة)",sceneTimeMarker:"الوقت / الفترة",
    sceneCharacters:"الشخصيات الحاضرة",sceneObjective:"الهدف الدرامي",sceneConflict:"الصراع",
    sceneEmotion:"الشعور السائد",sceneActions:"الأفعال الرئيسية",sceneStaging:"توجيه المشهد",
    sceneTransition:"الانتقال إلى المشهد التالي",sceneRevealedSecrets:"الأسرار التي كُشفت في المشهد",
    sceneRelationships:"العلاقات المعنية",sceneRelationshipState:"حالة هذه العلاقات",
    relationStateActive:"نشطة",relationStateStrained:"متوترة",relationStateEnded:"منتهية",
    relationStateBetrayed:"تمت فيها خيانة",relationStateRestored:"تم إصلاحها",
    sceneContinuityNote:"تفسير الاستمرارية (عند الحاجة)",sceneCreateButton:"إضافة المشهد",
    sceneUpdateButton:"تحديث المشهد",sceneListTitle:"المشاهد",sceneListEmpty:"لا توجد مشاهد في هذا الفصل.",
    sceneCreated:"تمت إضافة المشهد إلى الجلسة.",sceneUpdated:"تم تحديث المشهد ضمن الجلسة.",
    sceneDeleted:"تم حذف المشهد من الجلسة.",sceneDeleteConfirm:"هل تريد حذف هذا المشهد وحواره؟",
    selectScene:"اختيار هذا المشهد",dialogueEditorTitle:"حوار المشهد المحدد",
    dialogueCharacterConstraint:"يستخدم الحوار الشخصيات المعرفة والحاضرة في المشهد فقط.",
    selectSceneForDialogues:"اختر مشهدًا لتحرير حواره.",dialogueCreateTitle:"إضافة جملة",
    dialogueOrder:"ترتيب الكلام",dialogueSpeaker:"الشخصية",dialogueText:"النص",
    dialogueEmotion:"الشعور / القصد",dialogueDelivery:"توجيه الأداء (اختياري)",
    dialogueCreateButton:"إضافة الجملة",dialogueUpdateButton:"تحديث الجملة",
    dialogueListEmpty:"لا توجد جمل حوارية في هذا المشهد.",dialogueCreated:"تمت إضافة الحوار إلى الجلسة.",
    dialogueUpdated:"تم تحديث الحوار ضمن الجلسة.",dialogueDeleted:"تم حذف الحوار من الجلسة.",
    dialogueDeleteConfirm:"هل تريد حذف هذه الجملة؟",selectCharacter:"اختر شخصية",
    characterDeathEvent:"حدث الوفاة (اختياري)",characterInUse:"ترتبط هذه الشخصية بـ {count} عناصر سردية. أزل هذه الارتباطات أو عدّلها قبل الحذف.",
    secretPlanTitle:"جدولة كشف سر",secretPlanDescription:"اربط سرًا من دليل القصة بحدث زمني للتحقق من توقيت كشفه.",
    secretPlanSecret:"السر",secretPlanEvent:"حدث الكشف",createSecretPlanButton:"جدولة الكشف",
    secretPlanEmpty:"لا توجد أسرار مجدولة للكشف.",secretPlanCreated:"تمت جدولة الكشف ضمن الجلسة.",
    secretPlanDeleted:"تم حذف خطة الكشف.",secretPlanUpdated:"تم تحديث خطة الكشف.",
    secretPlanDeleteConfirm:"هل تريد حذف خطة الكشف؟",
    secretPlanInUse:"تُستخدم هذه الخطة في {count} مشاهد. أزل هذه الارتباطات أولًا.",
    updateSecretPlanButton:"تحديث خطة الكشف",timelineEventInUse:"يُستخدم هذا الحدث في {count} عناصر سردية. أزل هذه الارتباطات أولًا.",
    duplicateNumber:"هذا الرقم مستخدم بالفعل في هذا العنصر.",
    secretPlanNeedBibleSecret:"أضف هذا السر إلى دليل القصة أولًا.",secretPlanNeedTimelineEvent:"أضف حدثًا زمنيًا أولًا.",
    secretPlanDuplicate:"لدى هذا السر خطة كشف بالفعل.",scriptNoSeason:"لا توجد مواسم متاحة.",scriptNoEpisode:"لا توجد حلقات متاحة."
  }
};

let currentLanguage = "fr";
let currentType = "image";
let currentView = "home";
const dramaStore = new DramaSessionStore();
let activeDramaSeriesId = null;
let activeSeasonId = null;
let activeEpisodeId = null;
let activeActId = null;
let activeSceneId = null;
let editingCharacterId = null;
let editingRelationshipId = null;
let editingTimelineEventId = null;
let editingSeasonId = null;
let editingEpisodeId = null;
let editingActId = null;
let editingSceneId = null;
let editingSceneInitialRelationshipState = null;
let editingDialogueId = null;
let editingSecretPlanId = null;
let continuityIssues = [];
const viewTranslationKeys = {home:"overview",drama:"dramaStudio",image:"imageStudio",video:"videoStudio",mockup:"mockupStudio",editor:"editor",library:"library",plans:"viewPlans"};
const genreTranslationKeys = {drama:"genreDrama",romance:"genreRomance",thriller:"genreThriller",crime:"genreCrime",historical:"genreHistorical",fantasy:"genreFantasy",scifi:"genreScifi",horror:"genreHorror",comedy:"genreComedy",adventure:"genreAdventure"};
const languageTranslationKeys = {fr:"languageFrench",en:"languageEnglish",ar:"languageArabic"};
const audienceTranslationKeys = {general:"audienceGeneral",family:"audienceFamily",teen:"audienceTeen",adult:"audienceAdult"};
const formatTranslationKeys = {mini:"seriesFormatMini",long:"seriesFormatLong"};
const roleTranslationKeys = {lead:"roleLead",supporting:"roleSupporting",antagonist:"roleAntagonist"};
const relationshipTranslationKeys = {family:"relationFamily",friendship:"relationFriendship",love:"relationLove",rivalry:"relationRivalry",conflict:"relationConflict",alliance:"relationAlliance",betrayal:"relationBetrayal"};
const importanceTranslationKeys = {milestone:"eventMilestone",reveal:"eventReveal","turning-point":"eventTurningPoint"};
const $ = (id) => document.getElementById(id);
function translation(lang,key){
  return translations[lang][key]
    || mockupTranslations[lang][key]
    || dramaTranslations[lang][key]
    || narrativeTranslations[lang][key]
    || phase4Translations[lang][key];
}
function t(key){return translation(currentLanguage,key) || translation("en",key) || key;}
function setLanguage(lang){
  currentLanguage=lang;
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.body.classList.toggle("rtl",lang==="ar");
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translation(lang,key))el.textContent=t(key);});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const key=el.dataset.i18nPlaceholder;if(translation(lang,key))el.placeholder=t(key);});
  document.querySelectorAll("[data-i18n-label]").forEach(el=>{const key=el.dataset.i18nLabel;if(translation(lang,key))el.label=t(key);});
  document.querySelectorAll("[data-i18n-aria-label]").forEach(el=>{const key=el.dataset.i18nAriaLabel;if(translation(lang,key))el.setAttribute("aria-label",t(key));});
  $("crumb").textContent=t(viewTranslationKeys[currentView]||"overview");
  $("language").value=lang;
  renderDramaSeriesLists();
  renderDramaSeriesOptions();
  updateDramaSelectionLabels();
  renderNarrativeLists();
  renderSeasonList();
  renderEpisodeSelectors();
  renderEpisodeList();
  renderScriptEditor();
  renderSecretPlans();
  renderContinuityIssues();
  renderMockup();
  if(mockupState.background)$("mockupBackgroundName").textContent=mockupState.backgroundName;
  if(mockupState.artwork)$("mockupArtworkName").textContent=mockupState.artworkName;
  const activeMockupPreset=document.querySelector("[data-mockup-preset].is-selected");
  if(activeMockupPreset){
    $("mockupScenePrompt").value=mockupPresetPrompts[activeMockupPreset.dataset.mockupPreset][lang];
  }
  if(editingCharacterId){
    $("characterFormTitle").textContent=t("characterEditTitle");
    $("characterSubmitLabel").textContent=t("characterUpdateButton");
  }
  if(editingRelationshipId)$("relationshipSubmitLabel").textContent=t("relationshipUpdateButton");
  if(editingTimelineEventId)$("timelineSubmitLabel").textContent=t("timelineUpdateButton");
  syncNarrativeEditLabels();
  $("createSecretPlan").textContent=t(editingSecretPlanId?"updateSecretPlanButton":"createSecretPlanButton");
}
function showDramaPanel(panelName){
  document.querySelectorAll("[data-drama-panel]").forEach(panel=>{panel.hidden=panel.dataset.dramaPanel!==panelName;});
  document.querySelectorAll("[data-drama-tab]").forEach(tab=>{
    const selected=tab.dataset.dramaTab===panelName;
    tab.classList.toggle("active",selected);
    tab.setAttribute("aria-pressed",String(selected));
  });
}
function renderDramaSeriesList(listId,emptyId,limit=Infinity){
  const list=$(listId);
  const empty=$(emptyId);
  list.replaceChildren();
  const seriesList=dramaStore.listSeries();
  const noProjects=seriesList.length===0;
  list.hidden=noProjects;
  empty.hidden=!noProjects;
  if(noProjects)return;

  seriesList.slice(0,limit).forEach(series=>{
    const card=document.createElement("article");
    card.className="drama-series-card";
    const details=document.createElement("div");
    details.className="drama-series-details";
    const genre=document.createElement("span");
    genre.className="drama-series-genre";
    genre.textContent=t(genreTranslationKeys[series.genre]);
    const title=document.createElement("h3");
    title.textContent=series.title;
    const context=document.createElement("p");
    context.className="drama-series-context";
    context.textContent=`${series.country} · ${t(audienceTranslationKeys[series.audience])}`;
    const idea=document.createElement("p");
    idea.className="drama-series-context";
    idea.textContent=series.initialIdea;
    const metadata=document.createElement("p");
    metadata.className="drama-series-metadata";
    metadata.textContent=[
      t(languageTranslationKeys[series.language]),
      t(formatTranslationKeys[series.seriesFormat]),
      `${series.seasons} ${t("dramaMetadataSeasons")}`,
      `${series.episodesPerSeason} ${t("dramaMetadataEpisodes")}`,
      `${series.durationMinutes} ${t("dramaMetadataMinutes")}`
    ].join(" · ");
    const open=document.createElement("button");
    open.className="subtle-button";
    open.type="button";
    open.dataset.openDramaSeries=series.id;
    open.textContent=t("dramaOpenSeries");
    details.append(genre,title,context,idea,metadata);
    card.append(details,open);
    list.append(card);
  });
}
function renderDramaSeriesLists(){
  renderDramaSeriesList("dramaRecentList","dramaRecentEmpty",3);
  renderDramaSeriesList("dramaLibraryList","dramaLibraryEmpty");
}
function renderDramaSeriesOptions(){
  const select=$("dramaActiveSeriesSelect");
  const current=activeDramaSeriesId;
  select.replaceChildren();
  const placeholder=document.createElement("option");
  placeholder.value="";
  placeholder.textContent=t("dramaChooseSeries");
  select.append(placeholder);
  dramaStore.listSeries().forEach(series=>{
    const option=document.createElement("option");
    option.value=series.id;
    option.textContent=series.title;
    select.append(option);
  });
  select.value=dramaStore.listSeries().some(series=>series.id===current)?current:"";
}
function updateDramaSelectionLabels(){
  const selected=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  document.querySelectorAll("[data-drama-active-series]").forEach(el=>{
    el.textContent=selected?selected.title:t("dramaNoSelection");
  });
  $("dramaBibleNoSeries").hidden=Boolean(selected);
  $("dramaBibleForm").hidden=!selected;
  $("dramaTimelineNoSeries").hidden=Boolean(selected);
  $("dramaTimelineContent").hidden=!selected;
  $("dramaCharactersNoSeries").hidden=Boolean(selected);
  $("dramaCharactersContent").hidden=!selected;
  $("seasonsNoSeries").hidden=Boolean(selected);
  $("seasonsContent").hidden=!selected;
  $("episodesNoSeries").hidden=Boolean(selected);
  $("episodesContent").hidden=!selected;
  $("scriptNoSeries").hidden=Boolean(selected);
  $("scriptContent").hidden=!selected;
  $("continuityNoSeries").hidden=Boolean(selected);
  $("continuityContent").hidden=!selected;
  $("dramaActiveSeriesSelect").value=selected?selected.id:"";
}
function setFormValues(form,values={}){
  if(!form)throw new TypeError("Form is required.");
  Object.entries(values??{}).forEach(([name,value])=>{
    const field=form.elements.namedItem(name);
    if(!field)return;
    if(field.multiple){
      const selected=new Set(Array.isArray(value)?value:[]);
      [...field.options].forEach(option=>{option.selected=selected.has(option.value);});
    }else{
      field.value=Array.isArray(value)?value.join("\n"):value??"";
    }
  });
}
function setSelectedValues(id,values){
  const selected=new Set(values||[]);
  [...$(id).options].forEach(option=>{option.selected=selected.has(option.value);});
}
function formTextList(data,name){
  return String(data.get(name)||"").split(/\r?\n/).map(item=>item.trim()).filter(Boolean);
}
function selectedValues(id){
  return [...$(id).selectedOptions].map(option=>option.value).filter(Boolean);
}
function renderSelectOptions(selectId,items,{placeholderKey="selectCharacter",valueOf=item=>item.id,labelOf=item=>item.name,selectedValue}={}){
  const select=$(selectId);
  const current=selectedValue??(select.multiple?selectedValues(selectId):select.value);
  select.replaceChildren();
  if(placeholderKey){
    const option=document.createElement("option");
    option.value="";
    option.textContent=t(placeholderKey);
    select.append(option);
  }
  items.forEach(item=>{
    const option=document.createElement("option");
    option.value=valueOf(item);
    option.textContent=labelOf(item);
    select.append(option);
  });
  if(select.multiple){
    const selected=new Set(Array.isArray(current)?current:[]);
    [...select.options].forEach(option=>{option.selected=selected.has(option.value);});
  }else if(current){
    select.value=current;
  }
}
function resetCharacterEdit(){
  editingCharacterId=null;
  $("dramaCharacterForm").reset();
  $("characterFormTitle").textContent=t("characterCreateTitle");
  $("characterSubmitLabel").textContent=t("characterCreateButton");
  $("characterCancelEdit").hidden=true;
}
function resetRelationshipEdit(){
  editingRelationshipId=null;
  $("relationshipForm").reset();
  $("relationshipSubmitLabel").textContent=t("relationshipAddButton");
  $("relationshipCancelEdit").hidden=true;
}
function resetTimelineEdit(){
  editingTimelineEventId=null;
  $("dramaTimelineForm").reset();
  const eventCount=activeDramaSeriesId?dramaStore.listTimelineEvents(activeDramaSeriesId).length:0;
  $("timelineOrder").value=String(eventCount+1);
  $("timelineSubmitLabel").textContent=t("timelineAddButton");
  $("timelineCancelEdit").hidden=true;
}
function loadSelectedSeries(){
  const series=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  if(series){
    const bible=series.storyBible;
    setFormValues($("dramaBibleForm"),{
      ...bible,
      locations:bible.locations,
      coherenceRules:bible.coherenceRules,
      secrets:bible.secrets
    });
  }else{
    $("dramaBibleForm").reset();
  }
  activeSeasonId=null;
  activeEpisodeId=null;
  activeActId=null;
  activeSceneId=null;
  editingSeasonId=null;
  editingEpisodeId=null;
  editingActId=null;
  editingSceneId=null;
  editingDialogueId=null;
  resetSecretPlanEdit();
  resetCharacterEdit();
  resetRelationshipEdit();
  resetTimelineEdit();
  resetSeasonEdit();
  resetEpisodeEdit();
  resetActEdit();
  resetSceneEdit();
  resetDialogueEdit();
  $("dramaBibleStatus").textContent="";
  $("characterStatus").textContent="";
  $("relationshipStatus").textContent="";
  $("timelineStatus").textContent="";
  $("secretPlanStatus").textContent="";
  $("continuityStatus").textContent="";
  continuityIssues=[];
  renderSeasonList();
  renderEpisodeSelectors();
  renderEpisodeList();
  renderScriptEditor();
  renderNarrativeLists();
  renderSecretPlans();
  renderContinuityIssues();
}
function createTextNode(tag,className,text){
  const element=document.createElement(tag);
  if(className)element.className=className;
  element.textContent=text;
  return element;
}
function createRecordActions(editHandler,deleteHandler){
  const actions=document.createElement("div");
  actions.className="drama-record-actions";
  const edit=document.createElement("button");
  edit.type="button";
  edit.className="subtle-button";
  edit.textContent=t("editButton");
  edit.addEventListener("click",editHandler);
  const remove=document.createElement("button");
  remove.type="button";
  remove.className="subtle-button danger-button";
  remove.textContent=t("deleteButton");
  remove.addEventListener("click",deleteHandler);
  actions.append(edit,remove);
  return actions;
}
function renderCharacterRecords(characters){
  const list=$("characterList");
  list.replaceChildren();
  $("characterListEmpty").hidden=characters.length>0;
  const events=activeDramaSeriesId?dramaStore.listTimelineEvents(activeDramaSeriesId):[];
  characters.forEach(character=>{
    const card=document.createElement("article");
    card.className="drama-record-card";
    const header=document.createElement("div");
    header.className="drama-record-header";
    const identity=document.createElement("div");
    identity.append(
      createTextNode("h4","",character.name),
      createTextNode("span","drama-record-badge",t(roleTranslationKeys[character.role]))
    );
    const idLabel=createTextNode("small","drama-record-id",character.id);
    header.append(identity,idLabel);
    const details=document.createElement("dl");
    details.className="drama-record-details";
    [
      ["physicalDescription","characterPhysical"],
      ["personality","characterPersonality"],
      ["backstory","characterBackstory"],
      ["motivations","characterMotivations"],
      ["goals","characterGoals"],
      ["clothing","characterClothing"],
      ["visualReferences","characterVisualReferences"],
      ["storyArc","characterStoryArc"]
    ].forEach(([field,key])=>{
      if(!character[field])return;
      const wrapper=document.createElement("div");
      wrapper.append(createTextNode("dt","",t(key)),createTextNode("dd","",character[field]));
      details.append(wrapper);
    });
    if(character.deathTimelineEventId){
      const event=events.find(item=>item.id===character.deathTimelineEventId);
      if(event){
        const wrapper=document.createElement("div");
        wrapper.append(createTextNode("dt","",t("characterDeathEvent")),createTextNode("dd","",`${event.order}. ${event.title}`));
        details.append(wrapper);
      }
    }
    const actions=createRecordActions(
      ()=>beginCharacterEdit(character),
      ()=>deleteCharacter(character.id)
    );
    card.append(header,details,actions);
    list.append(card);
  });
}
function renderRelationshipRecords(relationships,characters){
  const list=$("relationshipList");
  list.replaceChildren();
  $("relationshipListEmpty").hidden=relationships.length>0;
  const characterById=new Map(characters.map(character=>[character.id,character]));
  relationships.forEach(relationship=>{
    const card=document.createElement("article");
    card.className="drama-record-card drama-relationship-record";
    const source=characterById.get(relationship.sourceCharacterId)?.name||relationship.sourceCharacterId;
    const target=characterById.get(relationship.targetCharacterId)?.name||relationship.targetCharacterId;
    const heading=createTextNode("h4","",`${source} · ${t(relationshipTranslationKeys[relationship.kind])} · ${target}`);
    const content=document.createElement("div");
    content.className="drama-record-header";
    content.append(heading,createTextNode("small","drama-record-id",relationship.id));
    const actions=createRecordActions(
      ()=>beginRelationshipEdit(relationship),
      ()=>deleteRelationship(relationship.id)
    );
    card.append(content);
    if(relationship.notes)card.append(createTextNode("p","drama-record-note",relationship.notes));
    card.append(actions);
    list.append(card);
  });
  const sourceValue=$("relationshipSource").value;
  const targetValue=$("relationshipTarget").value;
  [$("relationshipSource"),$("relationshipTarget")].forEach(select=>{
    select.replaceChildren();
    const placeholder=document.createElement("option");
    placeholder.value="";
    placeholder.textContent=t("relationshipChooseCharacter");
    select.append(placeholder);
    characters.forEach(character=>{
      const option=document.createElement("option");
      option.value=character.id;
      option.textContent=character.name;
      select.append(option);
    });
  });
  $("relationshipSource").value=characters.some(character=>character.id===sourceValue)?sourceValue:"";
  $("relationshipTarget").value=characters.some(character=>character.id===targetValue)?targetValue:"";
}
function renderTimelineRecords(events){
  const list=$("timelineList");
  list.replaceChildren();
  $("timelineEmpty").hidden=events.length>0;
  events.forEach(event=>{
    const card=document.createElement("li");
    card.className="drama-record-card timeline-record";
    const header=document.createElement("div");
    header.className="drama-record-header";
    const title=document.createElement("div");
    title.append(
      createTextNode("h4","",`${event.order}. ${event.title}`),
      createTextNode("span","drama-record-badge",t(importanceTranslationKeys[event.importance]))
    );
    header.append(title);
    const temporal=event.timeMarker?createTextNode("small","drama-record-time",event.timeMarker):null;
    if(temporal)header.append(temporal);
    card.append(header);
    if(event.description)card.append(createTextNode("p","drama-record-note",event.description));
    card.append(createRecordActions(
      ()=>beginTimelineEdit(event),
      ()=>deleteTimelineEvent(event.id)
    ));
    list.append(card);
  });
}
function renderNarrativeLists(){
  const series=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  if(!series){
    renderCharacterRecords([]);
    renderRelationshipRecords([],[]);
    renderTimelineRecords([]);
    renderEditorReferenceOptions(null);
    renderSecretPlans();
    return;
  }
  const characters=dramaStore.listCharacters(series.id);
  renderCharacterRecords(characters);
  renderRelationshipRecords(dramaStore.listRelationships(series.id),characters);
  renderTimelineRecords(dramaStore.listTimelineEvents(series.id));
  renderEditorReferenceOptions(series);
  renderSecretPlans();
}
function resetSeasonEdit(){
  editingSeasonId=null;
  $("seasonForm").reset();
  const seasons=activeDramaSeriesId?dramaStore.listSeasons(activeDramaSeriesId):[];
  $("seasonNumber").value=String(Math.max(0,...seasons.map(item=>item.number))+1);
  $("seasonEpisodeCount").value="8";
  $("seasonFormTitle").textContent=t("seasonCreateTitle");
  $("seasonSubmitLabel").textContent=t("seasonCreateButton");
  $("seasonCancelEdit").hidden=true;
}
function resetEpisodeEdit(){
  editingEpisodeId=null;
  $("episodeForm").reset();
  const episodes=activeDramaSeriesId&&activeSeasonId
    ?dramaStore.listEpisodes(activeDramaSeriesId,activeSeasonId):[];
  $("episodeNumber").value=String(Math.max(0,...episodes.map(item=>item.number))+1);
  $("episodeFormTitle").textContent=t("episodeCreateTitle");
  $("episodeSubmitLabel").textContent=t("episodeCreateButton");
  $("episodeCancelEdit").hidden=true;
}
function resetActEdit(){
  editingActId=null;
  $("actForm").reset();
  const acts=activeDramaSeriesId&&activeSeasonId&&activeEpisodeId
    ?dramaStore.listActs(activeDramaSeriesId,activeSeasonId,activeEpisodeId):[];
  $("actNumber").value=String(Math.max(0,...acts.map(item=>item.number))+1);
  $("actFormTitle").textContent=t("actCreateTitle");
  $("actSubmitLabel").textContent=t("actCreateButton");
  $("actCancelEdit").hidden=true;
}
function resetSceneEdit(){
  editingSceneId=null;
  editingSceneInitialRelationshipState=null;
  $("sceneForm").reset();
  $("sceneActSelect").disabled=false;
  const scenes=activeDramaSeriesId&&activeSeasonId&&activeEpisodeId&&activeActId
    ?dramaStore.listScenes(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeActId):[];
  $("sceneNumber").value=String(Math.max(0,...scenes.map(item=>item.number))+1);
  $("sceneFormTitle").textContent=t("sceneCreateTitle");
  $("sceneSubmitLabel").textContent=t("sceneCreateButton");
  $("sceneCancelEdit").hidden=true;
}
function resetDialogueEdit(){
  editingDialogueId=null;
  $("dialogueForm").reset();
  const dialogues=activeDramaSeriesId&&activeSeasonId&&activeEpisodeId&&activeSceneId
    ?dramaStore.listDialogues(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeSceneId):[];
  $("dialogueOrder").value=String(Math.max(0,...dialogues.map(item=>item.order))+1);
  $("dialogueFormTitle").textContent=t("dialogueCreateTitle");
  $("dialogueSubmitLabel").textContent=t("dialogueCreateButton");
  $("dialogueCancelEdit").hidden=true;
}
function syncNarrativeEditLabels(){
  const pairs=[
    [editingSeasonId,"seasonFormTitle","seasonCreateTitle","seasonSubmitLabel","seasonUpdateButton"],
    [editingEpisodeId,"episodeFormTitle","episodeCreateTitle","episodeSubmitLabel","episodeUpdateButton"],
    [editingActId,"actFormTitle","actCreateTitle","actSubmitLabel","actUpdateButton"],
    [editingSceneId,"sceneFormTitle","sceneCreateTitle","sceneSubmitLabel","sceneUpdateButton"],
    [editingDialogueId,"dialogueFormTitle","dialogueCreateTitle","dialogueSubmitLabel","dialogueUpdateButton"]
  ];
  pairs.forEach(([editingId,titleId,createKey,submitId,updateKey])=>{
    $(titleId).textContent=t(editingId?updateKey:createKey);
    $(submitId).textContent=t(editingId?updateKey:createKey);
  });
  $("seasonCancelEdit").hidden=!editingSeasonId;
  $("episodeCancelEdit").hidden=!editingEpisodeId;
  $("actCancelEdit").hidden=!editingActId;
  $("sceneCancelEdit").hidden=!editingSceneId;
  $("dialogueCancelEdit").hidden=!editingDialogueId;
}
function renderSeasonList(){
  const list=$("seasonList");
  if(!list)return;
  list.replaceChildren();
  const seasons=activeDramaSeriesId?dramaStore.listSeasons(activeDramaSeriesId):[];
  $("seasonListEmpty").hidden=seasons.length>0;
  seasons.forEach(season=>{
    const card=document.createElement("article");
    card.className="drama-record-card";
    const header=document.createElement("div");
    header.className="drama-record-header";
    header.append(
      createTextNode("h4","",`${t("seasonNumber")} ${season.number} · ${season.title}`),
      createTextNode("small","drama-record-id",`${season.episodes.length}/${season.episodeCount}`)
    );
    card.append(header);
    if(season.summary)card.append(createTextNode("p","drama-record-note",season.summary));
    if(season.narrativeGoals)card.append(createTextNode("p","drama-record-note",`${t("seasonGoals")}: ${season.narrativeGoals}`));
    card.append(createRecordActions(
      ()=>beginSeasonEdit(season),
      ()=>deleteSeason(season.id)
    ));
    list.append(card);
  });
}
function renderEpisodeSelectors(){
  const series=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  const seasons=series?dramaStore.listSeasons(series.id):[];
  if(!seasons.some(season=>season.id===activeSeasonId))activeSeasonId=seasons[0]?.id||null;
  renderSelectOptions("episodeSeasonSelect",seasons,{placeholderKey:"scriptNoSeason",labelOf:season=>`${season.number}. ${season.title}`,selectedValue:activeSeasonId||""});
  renderSelectOptions("scriptSeasonSelect",seasons,{placeholderKey:"scriptNoSeason",labelOf:season=>`${season.number}. ${season.title}`,selectedValue:activeSeasonId||""});
  const episodes=activeSeasonId?dramaStore.listEpisodes(series.id,activeSeasonId):[];
  if(!episodes.some(episode=>episode.id===activeEpisodeId))activeEpisodeId=episodes[0]?.id||null;
  renderSelectOptions("scriptEpisodeSelect",episodes,{
    placeholderKey:"scriptNoEpisode",
    labelOf:episode=>`${episode.number}. ${episode.title}`,
    selectedValue:activeEpisodeId||""
  });
  $("episodesNoSeason").hidden=seasons.length>0;
  $("episodeWorkspace").hidden=!activeSeasonId;
  $("scriptNoEpisode").hidden=Boolean(activeEpisodeId);
  $("scriptWorkspace").hidden=!activeEpisodeId;
}
function renderEpisodeList(){
  const list=$("episodeList");
  if(!list)return;
  list.replaceChildren();
  const episodes=activeDramaSeriesId&&activeSeasonId
    ?dramaStore.listEpisodes(activeDramaSeriesId,activeSeasonId):[];
  $("episodeListEmpty").hidden=episodes.length>0;
  episodes.forEach(episode=>{
    const card=document.createElement("article");
    card.className="drama-record-card";
    const header=document.createElement("div");
    header.className="drama-record-header";
    const title=document.createElement("div");
    title.append(
      createTextNode("h4","",`${episode.number}. ${episode.title}`),
      createTextNode("span","drama-record-badge",t({
        draft:"statusDraft",
        "in-progress":"statusInProgress",
        completed:"statusCompleted",
        revision:"statusRevision"
      }[episode.status]))
    );
    header.append(title);
    card.append(header);
    if(episode.summary)card.append(createTextNode("p","drama-record-note",episode.summary));
    const actions=createRecordActions(
      ()=>beginEpisodeEdit(episode),
      ()=>deleteEpisode(episode.id)
    );
    const open=document.createElement("button");
    open.type="button";
    open.className="subtle-button";
    open.textContent=t("dramaScriptsTab");
    open.addEventListener("click",()=>{
      activeEpisodeId=episode.id;
      renderEpisodeSelectors();
      renderScriptEditor();
      showDramaPanel("scripts");
    });
    actions.append(open);
    card.append(actions);
    list.append(card);
  });
}
function renderEditorReferenceOptions(series){
  const characters=series?series.characters:[];
  const events=series?series.timelineEvents.slice().sort((a,b)=>a.order-b.order):[];
  const relations=series?series.relationships:[];
  const plans=series?series.secretPlans:[];
  const selectedDeath=$("characterDeathEvent").value;
  renderSelectOptions("characterDeathEvent",events,{
    placeholderKey:"noDeathEvent",
    labelOf:event=>`${event.order}. ${event.title}`,
    selectedValue:selectedDeath
  });
  renderSelectOptions("episodeCharacters",characters,{placeholderKey:null});
  renderSelectOptions("episodeTimeline",events,{placeholderKey:null,labelOf:event=>`${event.order}. ${event.title}`});
  renderSelectOptions("sceneCharacters",characters,{placeholderKey:null});
  renderSelectOptions("sceneTimelineEvents",events,{placeholderKey:null,labelOf:event=>`${event.order}. ${event.title}`});
  renderSelectOptions("sceneRevealedSecrets",plans,{placeholderKey:null,labelOf:plan=>plan.secret});
  renderSelectOptions("sceneRelationshipIds",relations,{
    placeholderKey:null,
    labelOf:relation=>{
      const source=characters.find(item=>item.id===relation.sourceCharacterId)?.name||relation.sourceCharacterId;
      const target=characters.find(item=>item.id===relation.targetCharacterId)?.name||relation.targetCharacterId;
      return `${source} · ${t(relationshipTranslationKeys[relation.kind])} · ${target}`;
    }
  });
  const selectedAct=activeActId;
  const acts=series&&activeSeasonId&&activeEpisodeId
    ?dramaStore.listActs(series.id,activeSeasonId,activeEpisodeId):[];
  renderSelectOptions("sceneActSelect",acts,{
    placeholderKey:"selectAct",
    labelOf:act=>`${act.number}. ${act.title}`,
    selectedValue:selectedAct||""
  });
  const selectedScene=activeSceneId&&activeSeasonId&&activeEpisodeId
    ?dramaStore.listActs(series?.id,activeSeasonId,activeEpisodeId)
      .flatMap(act=>act.scenes).find(scene=>scene.id===activeSceneId)
    :null;
  const sceneCharacters=selectedScene
    ?characters.filter(character=>selectedScene.characterIds.includes(character.id))
    :[];
  renderSelectOptions("dialogueSpeaker",sceneCharacters,{
    placeholderKey:"selectCharacter",
    labelOf:character=>character.name
  });
}
function renderSecretPlans(){
  const list=$("secretPlanList");
  if(!list)return;
  list.replaceChildren();
  const series=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  const plans=series?series.secretPlans:[];
  const events=series?series.timelineEvents:[];
  const savedSecret=series?series.storyBible.secrets:[];
  const plannedSecrets=new Set(plans.map(plan=>plan.secret));
  renderSelectOptions("secretPlanSecret",savedSecret.filter(secret=>
    !plannedSecrets.has(secret)||plans.some(plan=>plan.id===editingSecretPlanId&&plan.secret===secret)
  ).map(secret=>({secret})),{
    placeholderKey:"secretPlanSecret",
    valueOf:item=>item.secret,
    labelOf:item=>item.secret,
    selectedValue:$("secretPlanSecret").value
  });
  renderSelectOptions("secretPlanEvent",events,{
    placeholderKey:"secretPlanEvent",
    labelOf:event=>`${event.order}. ${event.title}`,
    selectedValue:$("secretPlanEvent").value
  });
  $("secretPlanEmpty").hidden=plans.length>0;
  plans.forEach(plan=>{
    const card=document.createElement("article");
    card.className="drama-record-card";
    const event=events.find(item=>item.id===plan.revealTimelineEventId);
    const header=document.createElement("div");
    header.className="drama-record-header";
    header.append(
      createTextNode("h4","",plan.secret),
      createTextNode("small","drama-record-time",event?`${event.order}. ${event.title}`:t("continuityMissingSecretEvent"))
    );
    const actions=createRecordActions(
      ()=>beginSecretPlanEdit(plan),
      ()=>deleteSecretPlan(plan.id)
    );
    card.append(header,actions);
    list.append(card);
  });
}
function renderScriptEditor(){
  const series=activeDramaSeriesId?dramaStore.getSeries(activeDramaSeriesId):null;
  renderEpisodeSelectors();
  const acts=series&&activeSeasonId&&activeEpisodeId
    ?dramaStore.listActs(series.id,activeSeasonId,activeEpisodeId):[];
  if(!acts.some(act=>act.id===activeActId))activeActId=acts[0]?.id||null;
  renderEditorReferenceOptions(series);
  renderActRecords(acts);
  const scenes=activeActId
    ?dramaStore.listScenes(series.id,activeSeasonId,activeEpisodeId,activeActId):[];
  if(!scenes.some(scene=>scene.id===activeSceneId))activeSceneId=scenes[0]?.id||null;
  renderSceneRecords(scenes);
  renderDialogueEditor(series);
  $("actForm").querySelector("button[type=submit]").disabled=!activeEpisodeId;
  $("sceneForm").querySelector("button[type=submit]").disabled=!activeActId;
  $("dialogueForm").querySelector("button[type=submit]").disabled=!activeSceneId;
}
function renderActRecords(acts){
  const list=$("actList");
  list.replaceChildren();
  $("actListEmpty").hidden=acts.length>0;
  acts.forEach((act,index)=>{
    const card=document.createElement("li");
    card.className=`drama-record-card selectable-record${act.id===activeActId?" selected-record":""}`;
    const header=document.createElement("div");
    header.className="drama-record-header";
    header.append(
      createTextNode("h4","",`${act.number}. ${act.title}`),
      createTextNode("small","drama-record-id",`${act.scenes.length} ${t("sceneListTitle").toLowerCase()}`)
    );
    card.append(header);
    if(act.summary)card.append(createTextNode("p","drama-record-note",act.summary));
    const actions=createRecordActions(
      ()=>beginActEdit(act),
      ()=>deleteAct(act.id)
    );
    actions.append(createMoveButton(index>0,"moveUp",()=>moveAct(act.id,-1)),createMoveButton(index<acts.length-1,"moveDown",()=>moveAct(act.id,1)));
    const select=document.createElement("button");
    select.type="button";
    select.className="subtle-button";
    select.textContent=t("selectAct");
    select.addEventListener("click",()=>{
      activeActId=act.id;
      activeSceneId=null;
      resetSceneEdit();
      resetDialogueEdit();
      renderScriptEditor();
    });
    actions.append(select);
    card.append(actions);
    list.append(card);
  });
}
function renderSceneRecords(scenes){
  const list=$("sceneList");
  list.replaceChildren();
  $("sceneListEmpty").hidden=scenes.length>0;
  scenes.forEach((scene,index)=>{
    const card=document.createElement("li");
    card.className=`drama-record-card selectable-record${scene.id===activeSceneId?" selected-record":""}`;
    const header=document.createElement("div");
    header.className="drama-record-header";
    header.append(createTextNode("h4","",`${scene.number}. ${scene.title}`));
    if(scene.location)header.append(createTextNode("small","drama-record-time",scene.location));
    card.append(header);
    if(scene.description)card.append(createTextNode("p","drama-record-note",scene.description));
    const actions=createRecordActions(
      ()=>beginSceneEdit(scene),
      ()=>deleteScene(scene.id)
    );
    actions.append(createMoveButton(index>0,"moveUp",()=>moveScene(scene.id,-1)),createMoveButton(index<scenes.length-1,"moveDown",()=>moveScene(scene.id,1)));
    const select=document.createElement("button");
    select.type="button";
    select.className="subtle-button";
    select.textContent=t("selectScene");
    select.addEventListener("click",()=>{
      activeSceneId=scene.id;
      resetDialogueEdit();
      renderScriptEditor();
    });
    actions.append(select);
    card.append(actions);
    list.append(card);
  });
}
function renderDialogueEditor(series){
  const scene=series&&activeSeasonId&&activeEpisodeId&&activeSceneId
    ?dramaStore.listActs(series.id,activeSeasonId,activeEpisodeId)
      .flatMap(act=>act.scenes).find(item=>item.id===activeSceneId)
    :null;
  $("dialogueNoScene").hidden=Boolean(scene);
  $("dialogueWorkspace").hidden=!scene;
  const list=$("dialogueList");
  list.replaceChildren();
  if(!scene){
    $("dialogueListEmpty").hidden=true;
    return;
  }
  const dialogues=dramaStore.listDialogues(series.id,activeSeasonId,activeEpisodeId,scene.id);
  $("dialogueListEmpty").hidden=dialogues.length>0;
  const characters=new Map(series.characters.map(character=>[character.id,character]));
  dialogues.forEach(dialogue=>{
    const card=document.createElement("li");
    card.className="drama-record-card";
    const speaker=characters.get(dialogue.speakerCharacterId)?.name||dialogue.speakerCharacterId;
    card.append(
      createTextNode("h4","",`${dialogue.order}. ${speaker}`),
      createTextNode("p","dialogue-line",dialogue.text)
    );
    if(dialogue.emotion)card.append(createTextNode("small","drama-record-time",dialogue.emotion));
    if(dialogue.delivery)card.append(createTextNode("p","drama-record-note",dialogue.delivery));
    card.append(createRecordActions(
      ()=>beginDialogueEdit(dialogue),
      ()=>deleteDialogue(dialogue.id)
    ));
    list.append(card);
  });
}
function createMoveButton(enabled,key,handler){
  const button=document.createElement("button");
  button.type="button";
  button.className="subtle-button order-button";
  button.textContent=key==="moveUp"?"↑":"↓";
  button.setAttribute("aria-label",t(key));
  button.title=t(key);
  button.disabled=!enabled;
  button.addEventListener("click",handler);
  return button;
}
function renderContinuityIssues(){
  const list=$("continuityIssueList");
  if(!list)return;
  list.replaceChildren();
  const counts={
    errors:continuityIssues.filter(issue=>issue.level==="error").length,
    warnings:continuityIssues.filter(issue=>issue.level==="warning").length,
    infos:continuityIssues.filter(issue=>issue.level==="info").length
  };
  const summary=$("continuitySummary");
  summary.hidden=continuityIssues.length===0;
  summary.textContent=t("continuityIssueSummary")
    .replace("{errors}",String(counts.errors))
    .replace("{warnings}",String(counts.warnings))
    .replace("{infos}",String(counts.infos));
  $("continuityEmpty").hidden=continuityIssues.length>0;
  continuityIssues.forEach((issue,index)=>{
    const card=document.createElement("li");
    card.className=`drama-record-card continuity-issue level-${issue.level}`;
    const header=document.createElement("div");
    header.className="drama-record-header";
    const levelKey={error:"continuityLevelError",warning:"continuityLevelWarning",info:"continuityLevelInfo"}[issue.level];
    header.append(createTextNode("span","drama-record-badge",t(levelKey)));
    const messageKey={
      "season-episode-count":"continuitySeasonCount",
      "unknown-character":"continuityUnknownCharacter",
      "unknown-timeline-event":"continuityUnknownTimeline",
      "unknown-dialogue-speaker":"continuityUnknownSpeaker",
      "unknown-secret-plan":"continuityUnknownSecret",
      "unknown-relationship":"continuityUnknownRelationship",
      "relationship-participants":"continuityRelationshipParticipants",
      "unlisted-location":"continuityUnlistedLocation",
      "missing-secret-reveal-event":"continuityMissingSecretEvent",
      "unverifiable-secret-timing":"continuitySecretUnverifiable",
      "premature-secret-reveal":"continuityPrematureSecret",
      "missing-death-event":"continuityMissingDeathEvent",
      "unverifiable-death-continuity":"continuityDeathUnverifiable",
      "posthumous-appearance":"continuityPosthumous",
      "posthumous-explanation":"continuityPosthumousExplained",
      "chronology-reversal":"continuityChronologyReversal",
      "relationship-reversal":"continuityRelationshipReversal",
      "relationship-reversal-explained":"continuityRelationshipExplained",
      "no-canonical-locations":"continuityNoLocations",
      "no-seasons":"continuityNoSeasons",
      "no-episodes":"continuityNoEpisodes"
    }[issue.code]||null;
    const message=messageKey?t(messageKey):issue.message;
    const formatted=message.replace("{number}",String(issue.target.seasonId
      ?dramaStore.getSeason(activeDramaSeriesId,issue.target.seasonId).number:""))
      .replace("{value}",continuityIssueValue(issue));
    const details=createTextNode("p","drama-record-note",formatted);
    card.append(header,details);
    if(issue.target.seasonId||issue.target.episodeId){
      const open=document.createElement("button");
      open.type="button";
      open.className="subtle-button";
      open.textContent=t("openRelatedItem");
      open.addEventListener("click",()=>openContinuityTarget(issue.target));
      card.append(open);
    }
    list.append(card);
  });
}
function continuityIssueValue(issue){
  return issue.target.value||"";
}
function openContinuityTarget(target){
  activeSeasonId=target.seasonId||activeSeasonId;
  activeEpisodeId=target.episodeId||activeEpisodeId;
  activeActId=target.actId||activeActId;
  activeSceneId=target.sceneId||activeSceneId;
  renderEpisodeSelectors();
  renderEpisodeList();
  renderScriptEditor();
  showDramaPanel(target.actId?"scripts":"episodes");
}
function beginCharacterEdit(character){
  editingCharacterId=character.id;
  setFormValues($("dramaCharacterForm"),character);
  $("characterFormTitle").textContent=t("characterEditTitle");
  $("characterSubmitLabel").textContent=t("characterUpdateButton");
  $("characterCancelEdit").hidden=false;
  $("characterStatus").textContent="";
  $("characterName").focus();
}
function beginRelationshipEdit(relationship){
  editingRelationshipId=relationship.id;
  setFormValues($("relationshipForm"),relationship);
  $("relationshipSubmitLabel").textContent=t("relationshipUpdateButton");
  $("relationshipCancelEdit").hidden=false;
  $("relationshipStatus").textContent="";
}
function beginTimelineEdit(event){
  editingTimelineEventId=event.id;
  setFormValues($("dramaTimelineForm"),event);
  $("timelineSubmitLabel").textContent=t("timelineUpdateButton");
  $("timelineCancelEdit").hidden=false;
  $("timelineStatus").textContent="";
}
function beginSeasonEdit(season){
  setActiveSeason(season.id);
  editingSeasonId=season.id;
  setFormValues($("seasonForm"),season);
  $("seasonFormTitle").textContent=t("seasonUpdateButton");
  $("seasonSubmitLabel").textContent=t("seasonUpdateButton");
  $("seasonCancelEdit").hidden=false;
  $("seasonStatus").textContent="";
}
function beginEpisodeEdit(episode){
  setActiveEpisode(episode.id);
  editingEpisodeId=episode.id;
  setFormValues($("episodeForm"),episode);
  $("episodeFormTitle").textContent=t("episodeUpdateButton");
  $("episodeSubmitLabel").textContent=t("episodeUpdateButton");
  $("episodeCancelEdit").hidden=false;
  $("episodeStatusMessage").textContent="";
}
function beginActEdit(act){
  activeActId=act.id;
  activeSceneId=null;
  resetSceneEdit();
  resetDialogueEdit();
  renderScriptEditor();
  editingActId=act.id;
  setFormValues($("actForm"),act);
  $("actFormTitle").textContent=t("actUpdateButton");
  $("actSubmitLabel").textContent=t("actUpdateButton");
  $("actCancelEdit").hidden=false;
  $("actStatus").textContent="";
}
function beginSceneEdit(scene){
  activeSceneId=scene.id;
  renderScriptEditor();
  editingSceneId=scene.id;
  $("sceneActSelect").disabled=true;
  setFormValues($("sceneForm"),scene);
  setSelectedValues("sceneCharacters",scene.characterIds);
  setSelectedValues("sceneTimelineEvents",scene.timelineEventIds);
  setSelectedValues("sceneRevealedSecrets",scene.revealedSecretIds);
  setSelectedValues("sceneRelationshipIds",scene.relationshipStates.map(item=>item.relationshipId));
  $("sceneRelationshipState").value=scene.relationshipStates[0]?.state||"active";
  editingSceneInitialRelationshipState=scene.relationshipStates[0]?.state||"active";
  $("sceneFormTitle").textContent=t("sceneUpdateButton");
  $("sceneSubmitLabel").textContent=t("sceneUpdateButton");
  $("sceneCancelEdit").hidden=false;
  $("sceneStatus").textContent="";
}
function beginDialogueEdit(dialogue){
  editingDialogueId=dialogue.id;
  setFormValues($("dialogueForm"),dialogue);
  $("dialogueFormTitle").textContent=t("dialogueUpdateButton");
  $("dialogueSubmitLabel").textContent=t("dialogueUpdateButton");
  $("dialogueCancelEdit").hidden=false;
  $("dialogueStatus").textContent="";
}
function beginSecretPlanEdit(plan){
  editingSecretPlanId=plan.id;
  renderSecretPlans();
  $("secretPlanSecret").value=plan.secret;
  $("secretPlanEvent").value=plan.revealTimelineEventId;
  $("createSecretPlan").textContent=t("updateSecretPlanButton");
  $("secretPlanStatus").textContent="";
}
function setActiveSeason(seasonId){
  activeSeasonId=seasonId||null;
  activeEpisodeId=null;
  activeActId=null;
  activeSceneId=null;
  resetEpisodeEdit();
  resetActEdit();
  resetSceneEdit();
  resetDialogueEdit();
  renderEpisodeSelectors();
  renderEpisodeList();
  renderScriptEditor();
}
function setActiveEpisode(episodeId){
  activeEpisodeId=episodeId||null;
  activeActId=null;
  activeSceneId=null;
  resetActEdit();
  resetSceneEdit();
  resetDialogueEdit();
  renderEpisodeSelectors();
  renderEpisodeList();
  renderScriptEditor();
}
function moveAct(actId,direction){
  const acts=dramaStore.listActs(activeDramaSeriesId,activeSeasonId,activeEpisodeId);
  const index=acts.findIndex(item=>item.id===actId);
  const nextIndex=index+direction;
  if(index<0||nextIndex<0||nextIndex>=acts.length)return;
  [acts[index],acts[nextIndex]]=[acts[nextIndex],acts[index]];
  dramaStore.reorderActs(activeDramaSeriesId,activeSeasonId,activeEpisodeId,acts.map(item=>item.id));
  renderScriptEditor();
}
function moveScene(sceneId,direction){
  const scenes=dramaStore.listScenes(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeActId);
  const index=scenes.findIndex(item=>item.id===sceneId);
  const nextIndex=index+direction;
  if(index<0||nextIndex<0||nextIndex>=scenes.length)return;
  [scenes[index],scenes[nextIndex]]=[scenes[nextIndex],scenes[index]];
  dramaStore.reorderScenes(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeActId,scenes.map(item=>item.id));
  renderScriptEditor();
}
function deleteSeason(seasonId){
  const season=dramaStore.getSeason(activeDramaSeriesId,seasonId);
  const confirmText=season.episodes.length
    ?t("seasonCascadeConfirm").replace("{count}",String(season.episodes.length))
    :t("seasonDeleteConfirm");
  if(!window.confirm(confirmText))return;
  try{
    dramaStore.deleteSeason(activeDramaSeriesId,seasonId,{deleteEpisodes:season.episodes.length>0});
    if(activeSeasonId===seasonId){
      activeSeasonId=null;activeEpisodeId=null;activeActId=null;activeSceneId=null;
      resetEpisodeEdit();resetActEdit();resetSceneEdit();resetDialogueEdit();
    }
    renderSeasonList();renderEpisodeSelectors();renderEpisodeList();renderScriptEditor();
    showOperationStatus("seasonStatus","seasonDeleted");
  }catch(error){showOperationStatus("seasonStatus",null,error);}
}
function deleteEpisode(episodeId){
  if(!window.confirm(t("episodeDeleteConfirm")))return;
  try{
    dramaStore.deleteEpisode(activeDramaSeriesId,activeSeasonId,episodeId);
    if(activeEpisodeId===episodeId){
      activeEpisodeId=null;activeActId=null;activeSceneId=null;
      resetActEdit();resetSceneEdit();resetDialogueEdit();
    }
    resetEpisodeEdit();renderEpisodeSelectors();renderEpisodeList();renderScriptEditor();
    showOperationStatus("episodeStatusMessage","episodeDeleted");
  }catch(error){showOperationStatus("episodeStatusMessage",null,error);}
}
function deleteAct(actId){
  const act=dramaStore.listActs(activeDramaSeriesId,activeSeasonId,activeEpisodeId).find(item=>item.id===actId);
  if(!act)return;
  const confirmText=act.scenes.length
    ?t("actCascadeConfirm").replace("{count}",String(act.scenes.length))
    :t("actDeleteConfirm");
  if(!window.confirm(confirmText))return;
  try{
    dramaStore.deleteAct(activeDramaSeriesId,activeSeasonId,activeEpisodeId,actId,{deleteScenes:act.scenes.length>0});
    if(activeActId===actId){activeActId=null;activeSceneId=null;resetSceneEdit();resetDialogueEdit();}
    resetActEdit();renderScriptEditor();
    showOperationStatus("actStatus","actDeleted");
  }catch(error){showOperationStatus("actStatus",null,error);}
}
function deleteScene(sceneId){
  if(!window.confirm(t("sceneDeleteConfirm")))return;
  try{
    dramaStore.deleteScene(activeDramaSeriesId,activeSeasonId,activeEpisodeId,sceneId);
    if(activeSceneId===sceneId){activeSceneId=null;resetDialogueEdit();}
    resetSceneEdit();renderScriptEditor();
    showOperationStatus("sceneStatus","sceneDeleted");
  }catch(error){showOperationStatus("sceneStatus",null,error);}
}
function deleteDialogue(dialogueId){
  if(!window.confirm(t("dialogueDeleteConfirm")))return;
  try{
    dramaStore.deleteDialogue(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeSceneId,dialogueId);
    if(editingDialogueId===dialogueId)resetDialogueEdit();
    renderScriptEditor();
    showOperationStatus("dialogueStatus","dialogueDeleted");
  }catch(error){showOperationStatus("dialogueStatus",null,error);}
}
function deleteSecretPlan(planId){
  if(!window.confirm(t("secretPlanDeleteConfirm")))return;
  try{
    dramaStore.deleteSecretPlan(activeDramaSeriesId,planId);
    if(editingSecretPlanId===planId)resetSecretPlanEdit();
    renderNarrativeLists();
    showOperationStatus("secretPlanStatus","secretPlanDeleted");
  }catch(error){showOperationStatus("secretPlanStatus",null,error);}
}
function resetSecretPlanEdit(){
  editingSecretPlanId=null;
  $("createSecretPlan").textContent=t("createSecretPlanButton");
  $("secretPlanSecret").value="";
  $("secretPlanEvent").value="";
}
function showOperationStatus(elementId,successKey,error){
  const errorKeys={
    SEASON_HAS_EPISODES:"seasonDependencyError",
    ACT_HAS_SCENES:"actDependencyError",
    TIMELINE_EVENT_IN_USE:"timelineEventInUse",
    SECRET_PLAN_IN_USE:"secretPlanInUse"
  };
  let knownError=error?.code&&errorKeys[error.code]?t(errorKeys[error.code]):error?.message;
  if(error?.code&&errorKeys[error.code])knownError=knownError.replace("{count}",String(error.count));
  const inUseMatch=error?.message?.match(/^(Character|Secret plan) is referenced by (\d+)/);
  if(inUseMatch){
    const key=inUseMatch[1]==="Character"?"characterInUse":"secretPlanInUse";
    knownError=t(key).replace("{count}",inUseMatch[2]);
  }
  if(error?.message?.includes("already exists"))knownError=t("duplicateNumber");
  if(error?.message==="This relationship already exists.")knownError=t("relationshipDuplicate");
  if(error?.message==="A character cannot have a relationship with itself.")knownError=t("relationshipSelf");
  $(elementId).textContent=error
    ? `${t("sessionOperationError")} ${knownError}`
    : t(successKey);
}
function deleteCharacter(characterId){
  if(!window.confirm(t("confirmDeleteCharacter")))return;
  try{
    dramaStore.deleteCharacter(activeDramaSeriesId,characterId);
    if(editingCharacterId===characterId)resetCharacterEdit();
    renderNarrativeLists();
    $("characterStatus").textContent=t("characterDeleted");
  }catch(error){
    showOperationStatus("characterStatus",null,error);
  }
}
function deleteRelationship(relationshipId){
  if(!window.confirm(t("confirmDeleteRelationship")))return;
  try{
    dramaStore.deleteRelationship(activeDramaSeriesId,relationshipId);
    if(editingRelationshipId===relationshipId)resetRelationshipEdit();
    renderNarrativeLists();
    $("relationshipStatus").textContent=t("relationshipDeleted");
  }catch(error){
    showOperationStatus("relationshipStatus",null,error);
  }
}
function deleteTimelineEvent(eventId){
  if(!window.confirm(t("confirmDeleteEvent")))return;
  try{
    dramaStore.deleteTimelineEvent(activeDramaSeriesId,eventId);
    if(editingTimelineEventId===eventId)resetTimelineEdit();
    renderNarrativeLists();
    $("timelineStatus").textContent=t("timelineDeleted");
  }catch(error){
    showOperationStatus("timelineStatus",null,error);
  }
}
function openStudio(type){
  currentType=type;
  const isVideo=type==="video";
  const previewKey=isVideo?"videoPreviewEmpty":"imagePreviewEmpty";
  $("studioDialog").classList.remove("utility-modal");
  $("generatedResult").hidden=false;
  $("resultPlaceholderText").dataset.i18n=previewKey;
  $("resultPlaceholderText").textContent=t(previewKey);
  $("modalTitle").textContent=t(isVideo?"videoModalTitle":"imageModalTitle");
  $("modalDescription").textContent=t(isVideo?"videoModalDescription":"imageModalDescription");
  $("modalKicker").textContent=isVideo?"PIXORA MOTION STUDIO":"PIXORA IMAGE STUDIO";
  $("apiMessage").textContent="";
  $("studioModal").hidden=false;
  $("prompt").focus();
}
function closeStudio(){$("studioModal").hidden=true;}
const mockupState={
  background:null,backgroundName:"",artwork:null,artworkName:"",corners:[null,null,null,null],
  transformBaseCorners:null,selectedCorner:0,draggingCorner:null,step:1
};
let mockupGenerationToken=0;
const mockupMaxFileBytes=20*1024*1024;
const mockupPreviewMaxDimension=1800;
const mockupExportMaxDimension=8192;
const mockupPresetPrompts={
  wall:{
    fr:"Photographie réaliste d'un calendrier mural vierge suspendu sur un mur blanc chaud dans un intérieur moderne lumineux, lumière naturelle douce, ombres discrètes, papier texturé, page rectangulaire bien visible, sans texte ni logo.",
    en:"Photorealistic product mockup of a blank wall calendar hanging on a warm-white wall in a bright modern home, soft natural daylight, subtle shadows, visible paper texture, clear rectangular page, no text or logos.",
    ar:"صورة واقعية لنموذج تقويم جداري فارغ معلّق على جدار أبيض دافئ في منزل حديث ومشرق، ضوء طبيعي ناعم وظلال خفيفة وملمس ورق واضح، صفحة مستطيلة ظاهرة بلا نص أو شعارات."
  },
  desk:{
    fr:"Photographie réaliste d'un calendrier de bureau vierge posé debout sur un bureau minimaliste en bois, studio moderne et calme, lumière douce de fenêtre, quelques fournitures élégantes, page rectangulaire visible, sans texte ni logo.",
    en:"Photorealistic product mockup of a blank tent-style desk calendar standing on a minimalist wooden desk, calm modern studio, soft window light, tasteful stationery nearby, clear rectangular page, no text or logos.",
    ar:"صورة واقعية لنموذج تقويم مكتبي فارغ قائم على مكتب خشبي بسيط، استوديو حديث وهادئ، ضوء نافذة ناعم وبعض الأدوات الأنيقة، صفحة مستطيلة واضحة بلا نص أو شعارات."
  },
  lifestyle:{
    fr:"Photo éditoriale réaliste d'un calendrier vierge présenté dans une pièce contemporaine soigneusement décorée, lumière naturelle chaude, décoration neutre, matières réalistes et ombres douces, page rectangulaire bien visible, sans texte ni logo.",
    en:"Editorial lifestyle product photograph of a blank calendar in a thoughtfully styled contemporary room, warm natural light, neutral decor, realistic materials and soft shadows, clearly visible rectangular page, no text or logos.",
    ar:"صورة تحريرية واقعية لتقويم فارغ معروض في غرفة معاصرة منسقة بعناية، إضاءة طبيعية دافئة وديكور محايد ومواد واقعية وظلال ناعمة، صفحة مستطيلة واضحة بلا نص أو شعارات."
  }
};
$("mockupScenePrompt").value=mockupPresetPrompts.wall.fr;
function mockupStatus(key){$("mockupStatus").textContent=key?t(key):"";}
function setMockupStep(step){
  mockupState.step=step;
  $("mockupStepOne").hidden=step!==1;
  $("mockupStepTwo").hidden=step!==2;
  document.querySelectorAll("[data-mockup-step-indicator]").forEach(indicator=>{
    indicator.classList.toggle("is-active",Number(indicator.dataset.mockupStepIndicator)===step);
    indicator.classList.toggle("is-complete",Number(indicator.dataset.mockupStepIndicator)<step);
  });
  renderMockup();
}
function resetMockupTransformControls(){
  $("mockupScale").value="100";
  $("mockupPositionX").value="0";
  $("mockupPositionY").value="0";
  $("mockupScaleValue").value="100%";
  $("mockupScaleValue").textContent="100%";
  $("mockupPositionXValue").value="0%";
  $("mockupPositionXValue").textContent="0%";
  $("mockupPositionYValue").value="0%";
  $("mockupPositionYValue").textContent="0%";
}
function saveMockupTransformBase(){
  mockupState.transformBaseCorners=mockupState.corners.every(Boolean)
    ?mockupState.corners.map(point=>({...point}))
    :null;
}
function applyMockupTransform(){
  const base=mockupState.transformBaseCorners;
  if(!base)return;
  const scale=Number($("mockupScale").value)/100;
  const offsetX=Number($("mockupPositionX").value)/100;
  const offsetY=Number($("mockupPositionY").value)/100;
  const center=base.reduce((sum,point)=>({x:sum.x+point.x/4,y:sum.y+point.y/4}),{x:0,y:0});
  mockupState.corners=base.map(point=>({
    x:center.x+(point.x-center.x)*scale+offsetX,
    y:center.y+(point.y-center.y)*scale+offsetY
  }));
  renderMockup();
}
function resetMockupPlacement(){
  mockupState.corners=[null,null,null,null];
  mockupState.transformBaseCorners=null;
  mockupState.selectedCorner=0;
  mockupState.draggingCorner=null;
  resetMockupTransformControls();
  document.querySelectorAll("[data-mockup-corner]").forEach(button=>{
    button.classList.toggle("is-selected",button.dataset.mockupCorner==="0");
  });
  renderMockup();
}
function selectMockupCorner(index){
  mockupState.selectedCorner=index;
  document.querySelectorAll("[data-mockup-corner]").forEach(button=>{
    button.classList.toggle("is-selected",Number(button.dataset.mockupCorner)===index);
  });
}
function setMockupCorner(index,x,y){
  resetMockupTransformControls();
  mockupState.transformBaseCorners=null;
  mockupState.corners[index]={x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y))};
  saveMockupTransformBase();
  if(!mockupState.corners.every(Boolean)){
    const next=mockupState.corners.findIndex(point=>!point);
    if(next>=0)selectMockupCorner(next);
  }
  renderMockup();
}
function clearMockupCorners(){
  resetMockupPlacement();
}
function drawPerspectiveArtwork(context,canvas,homography){
  const cells=32;
  const pointAt=(column,row)=>mapToDestinationCoordinates(column/cells,row/cells,homography);
  const sourcePoint=(column,row)=>({
    x:(column/cells)*mockupState.artwork.width,
    y:(row/cells)*mockupState.artwork.height
  });
  const drawTriangle=(gridPoints)=>{
    const destination=gridPoints.map(([column,row])=>{
      const point=pointAt(column,row);
      return{x:point.x*canvas.width,y:point.y*canvas.height};
    });
    const source=gridPoints.map(([column,row])=>sourcePoint(column,row));
    const transform=solveAffineTransform(source,destination);
    context.save();
    context.beginPath();
    context.moveTo(destination[0].x,destination[0].y);
    context.lineTo(destination[1].x,destination[1].y);
    context.lineTo(destination[2].x,destination[2].y);
    context.closePath();
    context.clip();
    context.transform(transform.a,transform.b,transform.c,transform.d,transform.e,transform.f);
    context.drawImage(mockupState.artwork,0,0);
    context.restore();
  };
  for(let row=0;row<cells;row+=1){
    for(let column=0;column<cells;column+=1){
      const topLeft=[column,row],topRight=[column+1,row];
      const bottomRight=[column+1,row+1],bottomLeft=[column,row+1];
      drawTriangle([topLeft,topRight,bottomRight]);
      drawTriangle([topLeft,bottomRight,bottomLeft]);
    }
  }
}
function renderMockup(showCornerMarkers=true,canvas=$("mockupCanvas"),maxDimension=mockupPreviewMaxDimension,updateUi=true){
  const context=canvas.getContext("2d");
  const background=mockupState.background;
  if(updateUi){
    $("mockupPreviewEmpty").hidden=Boolean(background);
    $("mockupExport").disabled=true;
    const placementReady=mockupState.corners.every(Boolean);
    ["mockupScale","mockupPositionX","mockupPositionY"].forEach(id=>{
      $(id).disabled=!placementReady;
    });
  }
  context.clearRect(0,0,canvas.width,canvas.height);
  if(!background){
    canvas.width=0;canvas.height=0;
    if(updateUi)mockupStatus("mockupPreviewEmpty");
    return;
  }
  const scale=Math.min(1,maxDimension/Math.max(background.width,background.height));
  const width=Math.max(1,Math.round(background.width*scale));
  const height=Math.max(1,Math.round(background.height*scale));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  context.drawImage(background,0,0,width,height);
  const allCornersSet=mockupState.corners.every(Boolean);
  let valid=false;
  if(allCornersSet){
    valid=isValidQuadrilateral(mockupState.corners);
    if(valid&&mockupState.artwork){
      try{
        const homography=solveInversePerspective(mockupState.corners);
        context.save();
        context.globalAlpha=Number($("mockupOpacity").value)/100;
        context.globalCompositeOperation=$("mockupBlendMode").value;
        drawPerspectiveArtwork(context,canvas,homography);
        context.restore();
        if(updateUi)$("mockupExport").disabled=false;
      }catch(error){
        context.restore?.();
        if(updateUi)mockupStatus("mockupInvalidCorners");
        return;
      }
    }
  }
  if(showCornerMarkers&&mockupState.step===2){
    mockupState.corners.forEach((point,index)=>{
      if(!point)return;
      context.beginPath();
      context.arc(point.x*width,point.y*height,Math.max(7,width/180),0,Math.PI*2);
      context.fillStyle=index===mockupState.selectedCorner?"#c0aaff":"#8c78ef";
      context.fill();
      context.lineWidth=Math.max(2,width/900);
      context.strokeStyle="#ffffff";
      context.stroke();
    });
  }
  if(updateUi){
    if(mockupState.step===1)mockupStatus("mockupBaseReady");
    else if(!mockupState.artwork)mockupStatus("mockupNeedArtwork");
    else if(!allCornersSet)mockupStatus("mockupNeedCorners");
    else if(!valid)mockupStatus("mockupInvalidCorners");
    else mockupStatus("mockupPreviewReady");
  }
}
function setMockupBackground(bitmap,name){
  const previous=mockupState.background;
  mockupState.background=bitmap;
  mockupState.backgroundName=name;
  if(previous)previous.close();
  $("mockupBackgroundName").textContent=name;
  $("mockupSelectedScene").hidden=false;
  $("mockupContinue").disabled=false;
  resetMockupPlacement();
  setMockupStep(1);
}
async function loadMockupImage(file,target){
  if(!file)return;
  const setUploadStatus=key=>{
    if(target==="background")$("mockupCreatorStatus").textContent=t(key);
    else mockupStatus(key);
  };
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)){
    setUploadStatus("mockupImageInvalid");return;
  }
  if(file.size>mockupMaxFileBytes){setUploadStatus("mockupImageTooLarge");return;}
  try{
    const bitmap=await createImageBitmap(file);
    if(target==="background"){
      setMockupBackground(bitmap,file.name);
      $("mockupCreatorStatus").textContent=t("mockupSceneImported");
    }else{
      const previous=mockupState.artwork;
      mockupState.artwork=bitmap;
      mockupState.artworkName=file.name;
      if(previous)previous.close();
      $("mockupArtworkName").textContent=file.name;
      renderMockup();
    }
  }catch(error){
    setUploadStatus("mockupImageLoadError");
  }
}
async function generateMockupScene(){
  const prompt=$("mockupScenePrompt").value.trim();
  if(!prompt){
    $("mockupCreatorStatus").textContent=t("mockupPromptRequired");
    $("mockupScenePrompt").focus();
    return;
  }
  const button=$("mockupGenerate");
  const generationToken=++mockupGenerationToken;
  button.disabled=true;
  $("mockupContinue").disabled=true;
  $("mockupCreatorStatus").textContent=t("mockupGenerating");
  try{
    const response=await fetch("/api/generate",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({type:"image",prompt,style:$("mockupSceneStyle").value})
    });
    const data=await response.json();
    if(!response.ok||!data.success||data.type!=="image"||typeof data.image!=="string"){
      throw new Error(data.message||t("providerMissing"));
    }
    const imageResponse=await fetch(data.image);
    if(!imageResponse.ok)throw new Error(t("mockupImageLoadError"));
    const bitmap=await createImageBitmap(await imageResponse.blob());
    if(generationToken!==mockupGenerationToken){bitmap.close();return;}
    setMockupBackground(bitmap,`${t("mockupGeneratedScene")} · ${data.model||"Workers AI"}`);
    $("mockupCreatorStatus").textContent=t("mockupBaseReady");
  }catch(error){
    $("mockupCreatorStatus").textContent=`${t("mockupGenerationError")} ${error.message||t("providerMissing")}`;
  }finally{
    button.disabled=false;
    $("mockupContinue").disabled=!mockupState.background;
  }
}
async function exportMockupPng(){
  if(!mockupState.background||!mockupState.artwork
    ||!mockupState.corners.every(Boolean)||!isValidQuadrilateral(mockupState.corners))return;
  const exportCanvas=document.createElement("canvas");
  try{
    renderMockup(false,exportCanvas,mockupExportMaxDimension,false);
    const blob=await new Promise((resolve,reject)=>{
      exportCanvas.toBlob(result=>{
        if(result)resolve(result);else reject(new Error("Canvas PNG encoding failed."));
      },"image/png");
    });
    const url=URL.createObjectURL(blob);
    const link=document.createElement("a");
    link.href=url;
    link.download="pixora-calendar-mockup.png";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){
    mockupStatus("mockupExportError");
  }finally{
    exportCanvas.width=0;
    exportCanvas.height=0;
    renderMockup();
  }
}
function navigate(view){
  currentView=view;
  $("crumb").textContent=t(viewTranslationKeys[view]||"overview");
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.view===view));
  $("sidebar").classList.remove("open");
  const isDrama=view==="drama";
  const isMockup=view==="mockup";
  $("dashboardView").hidden=isDrama||isMockup;
  $("dramaStudioView").hidden=!isDrama;
  $("mockupStudioView").hidden=!isMockup;
  window.scrollTo(0,0);
  if(isDrama){
    showDramaPanel("overview");
    return;
  }
  if(view==="image"||view==="video"){openStudio(view);return;}
  if(view==="editor"||view==="library"||view==="plans"){
    $("modalTitle").textContent=view==="editor"?t("editor"):view==="library"?t("library"):t("viewPlans");
    $("modalDescription").textContent=t("providerMissing");
    $("modalKicker").textContent="PIXORA AI";
    $("apiMessage").textContent=t("providerMissing");
    $("generationForm").style.display="none";
    $("studioDialog").classList.add("utility-modal");
    $("generatedResult").hidden=true;
    $("studioModal").hidden=false;
  }
}
document.querySelectorAll("[data-view]").forEach(el=>el.addEventListener("click",()=>navigate(el.dataset.view)));
document.querySelectorAll("[data-mockup-preset]").forEach(button=>button.addEventListener("click",()=>{
  const prompt=mockupPresetPrompts[button.dataset.mockupPreset]?.[currentLanguage];
  if(!prompt)return;
  $("mockupScenePrompt").value=prompt;
  $("mockupSceneStyle").value="photoreal";
  document.querySelectorAll("[data-mockup-preset]").forEach(preset=>{
    preset.classList.toggle("is-selected",preset===button);
  });
  $("mockupCreatorStatus").textContent="";
}));
$("mockupScenePrompt").addEventListener("input",()=>{
  document.querySelectorAll("[data-mockup-preset]").forEach(button=>button.classList.remove("is-selected"));
});
$("mockupGenerate").addEventListener("click",generateMockupScene);
$("mockupContinue").addEventListener("click",()=>{
  if(!mockupState.background)return;
  setMockupStep(2);
});
$("mockupBackToScene").addEventListener("click",()=>setMockupStep(1));
document.querySelectorAll("[data-mockup-corner]").forEach(button=>button.addEventListener("click",()=>{
  selectMockupCorner(Number(button.dataset.mockupCorner));
  renderMockup();
}));
$("mockupBackgroundInput").addEventListener("change",event=>{
  mockupGenerationToken+=1;
  loadMockupImage(event.currentTarget.files[0],"background");
});
$("mockupArtworkInput").addEventListener("change",event=>loadMockupImage(event.currentTarget.files[0],"artwork"));
$("mockupCanvas").addEventListener("pointerdown",event=>{
  if(!mockupState.background)return;
  event.preventDefault();
  const canvas=event.currentTarget;
  const bounds=canvas.getBoundingClientRect();
  const x=(event.clientX-bounds.left)/bounds.width;
  const y=(event.clientY-bounds.top)/bounds.height;
  const nearest=mockupState.corners.reduce((closest,point,index)=>{
    if(!point)return closest;
    const distance=Math.hypot((point.x-x)*bounds.width,(point.y-y)*bounds.height);
    return distance<closest.distance?{index,distance}:closest;
  },{index:-1,distance:Infinity});
  if(nearest.distance<24){
    selectMockupCorner(nearest.index);
    resetMockupTransformControls();
    mockupState.transformBaseCorners=null;
    mockupState.draggingCorner=nearest.index;
    canvas.setPointerCapture(event.pointerId);
    renderMockup();
    return;
  }
  if(x<0||x>1||y<0||y>1)return;
  setMockupCorner(mockupState.selectedCorner,x,y);
});
$("mockupCanvas").addEventListener("pointermove",event=>{
  if(mockupState.draggingCorner===null)return;
  const bounds=event.currentTarget.getBoundingClientRect();
  setMockupCorner(
    mockupState.draggingCorner,
    (event.clientX-bounds.left)/bounds.width,
    (event.clientY-bounds.top)/bounds.height
  );
});
const finishMockupCornerDrag=()=>{
  if(mockupState.draggingCorner===null)return;
  mockupState.draggingCorner=null;
  saveMockupTransformBase();
  renderMockup();
};
$("mockupCanvas").addEventListener("pointerup",finishMockupCornerDrag);
$("mockupCanvas").addEventListener("pointercancel",finishMockupCornerDrag);
[
  ["mockupScale","mockupScaleValue","%"],
  ["mockupPositionX","mockupPositionXValue","%"],
  ["mockupPositionY","mockupPositionYValue","%"]
].forEach(([inputId,outputId,suffix])=>$(inputId).addEventListener("input",event=>{
  const output=`${event.currentTarget.value}${suffix}`;
  $(outputId).value=output;
  $(outputId).textContent=output;
  applyMockupTransform();
}));
$("mockupBlendMode").addEventListener("change",renderMockup);
$("mockupOpacity").addEventListener("input",event=>{
  $("mockupOpacityValue").value=`${event.currentTarget.value}%`;
  $("mockupOpacityValue").textContent=`${event.currentTarget.value}%`;
  renderMockup();
});
$("mockupResetCorners").addEventListener("click",clearMockupCorners);
$("mockupExport").addEventListener("click",exportMockupPng);
document.querySelectorAll("[data-drama-tab]").forEach(tab=>tab.addEventListener("click",()=>showDramaPanel(tab.dataset.dramaTab)));
document.querySelectorAll("[data-drama-goto]").forEach(button=>button.addEventListener("click",()=>showDramaPanel(button.dataset.dramaGoto)));
$("dramaStudioView").addEventListener("click",e=>{
  const button=e.target.closest("[data-open-drama-series]");
  if(!button)return;
  activeDramaSeriesId=button.dataset.openDramaSeries;
  renderDramaSeriesOptions();
  updateDramaSelectionLabels();
  loadSelectedSeries();
  showDramaPanel("seasons");
});
$("dramaActiveSeriesSelect").addEventListener("change",e=>{
  activeDramaSeriesId=e.target.value||null;
  updateDramaSelectionLabels();
  loadSelectedSeries();
});
$("dramaSeriesForm").addEventListener("submit",e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const series={
    title:String(data.get("title")).trim(),
    genre:String(data.get("genre")),
    language:String(data.get("language")),
    audience:String(data.get("audience")),
    country:String(data.get("country")).trim(),
    culturalContext:String(data.get("culturalContext")).trim(),
    seriesFormat:String(data.get("seriesFormat")),
    seasons:Number(data.get("seasons")),
    episodesPerSeason:Number(data.get("episodesPerSeason")),
    durationMinutes:Number(data.get("durationMinutes")),
    visualStyle:String(data.get("visualStyle")),
    initialIdea:String(data.get("initialIdea")).trim()
  };
  try{
    const created=dramaStore.createSeries(series);
    activeDramaSeriesId=created.id;
    $("dramaFormStatus").textContent="";
    renderDramaSeriesLists();
    renderDramaSeriesOptions();
    updateDramaSelectionLabels();
    loadSelectedSeries();
    $("dramaLibraryStatus").textContent=t("dramaSessionAdded");
    e.currentTarget.reset();
    $("dramaLanguage").value=currentLanguage;
    showDramaPanel("library");
  }catch(error){
    $("dramaFormStatus").textContent=`${t("sessionOperationError")} ${error.message}`;
  }
});
$("dramaBibleForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId)return;
  const data=new FormData(e.currentTarget);
  const list=(name)=>String(data.get(name)||"").split(/\r?\n/).map(item=>item.trim()).filter(Boolean);
  try{
    dramaStore.updateStoryBible(activeDramaSeriesId,{
      universe:String(data.get("universe")||""),
      era:String(data.get("era")||""),
      mainPlot:String(data.get("mainPlot")||""),
      culturalContext:String(data.get("culturalContext")||""),
      chronologyNotes:String(data.get("chronologyNotes")||""),
      locations:list("locations"),
      coherenceRules:list("coherenceRules"),
      secrets:list("secrets")
    });
    showOperationStatus("dramaBibleStatus","bibleUpdated");
  }catch(error){
    showOperationStatus("dramaBibleStatus",null,error);
  }
});
$("dramaCharacterForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId)return;
  const data=new FormData(e.currentTarget);
  const character=Object.fromEntries([
    "name","role","physicalDescription","personality","backstory","motivations",
    "goals","clothing","visualReferences","storyArc"
  ].map(field=>[field,String(data.get(field)||"")]));
  try{
    if(editingCharacterId){
      dramaStore.updateCharacter(activeDramaSeriesId,editingCharacterId,character);
      resetCharacterEdit();
      showOperationStatus("characterStatus","characterUpdated");
    }else{
      dramaStore.createCharacter(activeDramaSeriesId,character);
      e.currentTarget.reset();
      showOperationStatus("characterStatus","characterCreated");
    }
    renderNarrativeLists();
  }catch(error){
    showOperationStatus("characterStatus",null,error);
  }
});
$("characterCancelEdit").addEventListener("click",()=>{
  resetCharacterEdit();
  $("characterStatus").textContent="";
});
$("relationshipForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId)return;
  const data=new FormData(e.currentTarget);
  const relationship=Object.fromEntries(
    ["sourceCharacterId","targetCharacterId","kind","notes"]
      .map(field=>[field,String(data.get(field)||"")])
  );
  try{
    if(editingRelationshipId){
      dramaStore.updateRelationship(activeDramaSeriesId,editingRelationshipId,relationship);
      resetRelationshipEdit();
      showOperationStatus("relationshipStatus","relationshipUpdated");
    }else{
      dramaStore.createRelationship(activeDramaSeriesId,relationship);
      e.currentTarget.reset();
      showOperationStatus("relationshipStatus","relationshipCreated");
    }
    renderNarrativeLists();
  }catch(error){
    showOperationStatus("relationshipStatus",null,error);
  }
});
$("relationshipCancelEdit").addEventListener("click",()=>{
  resetRelationshipEdit();
  $("relationshipStatus").textContent="";
});
$("dramaTimelineForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId)return;
  const data=new FormData(e.currentTarget);
  const event={
    order:Number(data.get("order")),
    timeMarker:String(data.get("timeMarker")||""),
    title:String(data.get("title")||""),
    importance:String(data.get("importance")),
    description:String(data.get("description")||"")
  };
  try{
    if(editingTimelineEventId){
      dramaStore.updateTimelineEvent(activeDramaSeriesId,editingTimelineEventId,event);
      resetTimelineEdit();
      showOperationStatus("timelineStatus","timelineUpdated");
    }else{
      dramaStore.createTimelineEvent(activeDramaSeriesId,event);
      resetTimelineEdit();
      showOperationStatus("timelineStatus","timelineCreated");
    }
    renderNarrativeLists();
  }catch(error){
    showOperationStatus("timelineStatus",null,error);
  }
});
$("timelineCancelEdit").addEventListener("click",()=>{
  resetTimelineEdit();
  $("timelineStatus").textContent="";
});
$("seasonForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId)return;
  const data=new FormData(e.currentTarget);
  const season={
    number:Number(data.get("number")),
    episodeCount:Number(data.get("episodeCount")),
    title:String(data.get("title")||"").trim(),
    summary:String(data.get("summary")||"").trim(),
    narrativeGoals:String(data.get("narrativeGoals")||"").trim(),
    mainPlot:String(data.get("mainPlot")||"").trim(),
    subplots:formTextList(data,"subplots"),
    opening:String(data.get("opening")||"").trim(),
    conclusion:String(data.get("conclusion")||"").trim(),
    reveals:formTextList(data,"reveals"),
    carryForward:formTextList(data,"carryForward")
  };
  try{
    if(editingSeasonId){
      dramaStore.updateSeason(activeDramaSeriesId,editingSeasonId,season);
      resetSeasonEdit();
      showOperationStatus("seasonStatus","seasonUpdated");
    }else{
      const created=dramaStore.createSeason(activeDramaSeriesId,season);
      activeSeasonId=created.id;
      activeEpisodeId=null;activeActId=null;activeSceneId=null;
      resetSeasonEdit();resetEpisodeEdit();resetActEdit();resetSceneEdit();resetDialogueEdit();
      showOperationStatus("seasonStatus","seasonCreated");
    }
    renderSeasonList();renderEpisodeSelectors();renderEpisodeList();renderScriptEditor();
  }catch(error){showOperationStatus("seasonStatus",null,error);}
});
$("seasonCancelEdit").addEventListener("click",()=>{
  resetSeasonEdit();
  $("seasonStatus").textContent="";
});
$("episodeForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId||!activeSeasonId)return;
  const data=new FormData(e.currentTarget);
  const episode={
    number:Number(data.get("number")),
    status:String(data.get("status")),
    title:String(data.get("title")||"").trim(),
    summary:String(data.get("summary")||"").trim(),
    narrativeObjective:String(data.get("narrativeObjective")||"").trim(),
    mainPlot:String(data.get("mainPlot")||"").trim(),
    subplots:formTextList(data,"subplots"),
    characterIds:selectedValues("episodeCharacters"),
    openingSituation:String(data.get("openingSituation")||"").trim(),
    incitingIncident:String(data.get("incitingIncident")||"").trim(),
    centralConflict:String(data.get("centralConflict")||"").trim(),
    climax:String(data.get("climax")||"").trim(),
    conclusion:String(data.get("conclusion")||"").trim(),
    nextEpisodeConsequences:String(data.get("nextEpisodeConsequences")||"").trim(),
    timelineEventIds:selectedValues("episodeTimeline")
  };
  try{
    if(editingEpisodeId){
      dramaStore.updateEpisode(activeDramaSeriesId,activeSeasonId,editingEpisodeId,episode);
      resetEpisodeEdit();
      showOperationStatus("episodeStatusMessage","episodeUpdated");
    }else{
      const created=dramaStore.createEpisode(activeDramaSeriesId,activeSeasonId,episode);
      activeEpisodeId=created.id;activeActId=null;activeSceneId=null;
      resetEpisodeEdit();resetActEdit();resetSceneEdit();resetDialogueEdit();
      showOperationStatus("episodeStatusMessage","episodeCreated");
    }
    renderEpisodeSelectors();renderEpisodeList();renderScriptEditor();
  }catch(error){showOperationStatus("episodeStatusMessage",null,error);}
});
$("episodeCancelEdit").addEventListener("click",()=>{
  resetEpisodeEdit();
  $("episodeStatusMessage").textContent="";
});
$("episodeSeasonSelect").addEventListener("change",e=>setActiveSeason(e.target.value));
$("scriptSeasonSelect").addEventListener("change",e=>setActiveSeason(e.target.value));
$("scriptEpisodeSelect").addEventListener("change",e=>setActiveEpisode(e.target.value));
$("actForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId||!activeSeasonId||!activeEpisodeId)return;
  const data=new FormData(e.currentTarget);
  const act={number:Number(data.get("number")),title:String(data.get("title")||"").trim(),summary:String(data.get("summary")||"").trim()};
  try{
    if(editingActId){
      dramaStore.updateAct(activeDramaSeriesId,activeSeasonId,activeEpisodeId,editingActId,act);
      resetActEdit();showOperationStatus("actStatus","actUpdated");
    }else{
      const created=dramaStore.createAct(activeDramaSeriesId,activeSeasonId,activeEpisodeId,act);
      activeActId=created.id;activeSceneId=null;
      resetActEdit();resetSceneEdit();resetDialogueEdit();
      showOperationStatus("actStatus","actCreated");
    }
    renderScriptEditor();
  }catch(error){showOperationStatus("actStatus",null,error);}
});
$("actCancelEdit").addEventListener("click",()=>{
  resetActEdit();$("actStatus").textContent="";
});
$("sceneActSelect").addEventListener("change",e=>{
  if(editingSceneId)return;
  activeActId=e.target.value||null;
  activeSceneId=null;
  resetSceneEdit();resetDialogueEdit();renderScriptEditor();
});
$("sceneForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId||!activeSeasonId||!activeEpisodeId)return;
  const data=new FormData(e.currentTarget);
  const characterIds=selectedValues("sceneCharacters");
  const relationshipState=$("sceneRelationshipState").value;
  const note=String(data.get("continuityNote")||"").trim();
  const existingScene=editingSceneId
    ?dramaStore.listScenes(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeActId)
      .find(item=>item.id===editingSceneId)
    :null;
  const preserveRelationshipStates=Boolean(existingScene&&relationshipState===editingSceneInitialRelationshipState);
  const scene={
    number:Number(data.get("number")),
    title:String(data.get("title")||"").trim(),
    description:String(data.get("description")||"").trim(),
    location:String(data.get("location")||"").trim(),
    timeMarker:String(data.get("timeMarker")||"").trim(),
    characterIds,
    timelineEventIds:selectedValues("sceneTimelineEvents"),
    revealedSecretIds:selectedValues("sceneRevealedSecrets"),
    relationshipStates:selectedValues("sceneRelationshipIds").map(relationshipId=>{
      const previous=preserveRelationshipStates
        ?existingScene.relationshipStates.find(item=>item.relationshipId===relationshipId)
        :null;
      return previous||{relationshipId,state:relationshipState,note};
    }),
    dramaticObjective:String(data.get("dramaticObjective")||"").trim(),
    conflict:String(data.get("conflict")||"").trim(),
    dominantEmotion:String(data.get("dominantEmotion")||"").trim(),
    actions:String(data.get("actions")||"").trim(),
    staging:String(data.get("staging")||"").trim(),
    transition:String(data.get("transition")||"").trim(),
    continuityNote:note
  };
  try{
    if(editingSceneId){
      dramaStore.updateScene(activeDramaSeriesId,activeSeasonId,activeEpisodeId,editingSceneId,scene);
      resetSceneEdit();showOperationStatus("sceneStatus","sceneUpdated");
    }else{
      const selectedActId=$("sceneActSelect").value;
      if(!selectedActId)throw new Error(t("selectAct"));
      activeActId=selectedActId;
      const created=dramaStore.createScene(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeActId,scene);
      activeSceneId=created.id;
      resetSceneEdit();resetDialogueEdit();
      showOperationStatus("sceneStatus","sceneCreated");
    }
    renderScriptEditor();
  }catch(error){showOperationStatus("sceneStatus",null,error);}
});
$("sceneCancelEdit").addEventListener("click",()=>{
  resetSceneEdit();$("sceneStatus").textContent="";
});
$("dialogueForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!activeDramaSeriesId||!activeSeasonId||!activeEpisodeId||!activeSceneId)return;
  const data=new FormData(e.currentTarget);
  const dialogue={
    order:Number(data.get("order")),
    speakerCharacterId:String(data.get("speakerCharacterId")||""),
    text:String(data.get("text")||"").trim(),
    emotion:String(data.get("emotion")||"").trim(),
    delivery:String(data.get("delivery")||"").trim()
  };
  try{
    if(editingDialogueId){
      dramaStore.updateDialogue(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeSceneId,editingDialogueId,dialogue);
      resetDialogueEdit();showOperationStatus("dialogueStatus","dialogueUpdated");
    }else{
      dramaStore.createDialogue(activeDramaSeriesId,activeSeasonId,activeEpisodeId,activeSceneId,dialogue);
      resetDialogueEdit();showOperationStatus("dialogueStatus","dialogueCreated");
    }
    renderScriptEditor();
  }catch(error){showOperationStatus("dialogueStatus",null,error);}
});
$("dialogueCancelEdit").addEventListener("click",()=>{
  resetDialogueEdit();$("dialogueStatus").textContent="";
});
$("createSecretPlan").addEventListener("click",()=>{
  if(!activeDramaSeriesId)return;
  const secret=$("secretPlanSecret").value;
  const revealTimelineEventId=$("secretPlanEvent").value;
  try{
    if(editingSecretPlanId){
      dramaStore.updateSecretPlan(activeDramaSeriesId,editingSecretPlanId,{secret,revealTimelineEventId});
      resetSecretPlanEdit();showOperationStatus("secretPlanStatus","secretPlanUpdated");
    }else{
      dramaStore.createSecretPlan(activeDramaSeriesId,{secret,revealTimelineEventId});
      showOperationStatus("secretPlanStatus","secretPlanCreated");
    }
    renderSecretPlans();
  }catch(error){showOperationStatus("secretPlanStatus",null,error);}
});
$("prepareNarrativeContext").addEventListener("click",()=>{
  if(!activeDramaSeriesId||!activeSeasonId||!activeEpisodeId)return;
  try{
    const request=buildNarrativeRequest(dramaStore,{
      seriesId:activeDramaSeriesId,
      seasonId:activeSeasonId,
      episodeId:activeEpisodeId,
      language:currentLanguage
    });
    const context=request.context;
    $("narrativeContextPreview").textContent=JSON.stringify(request,null,2);
    $("narrativeContextPreview").hidden=false;
    $("narrativeContextStatus").textContent=t("contextPrepared")
      .replace("{episodes}",String(context.previousEpisodes.length))
      .replace("{characters}",String(context.characters.length))
      .replace("{events}",String(context.timelineEvents.length));
  }catch(error){
    $("narrativeContextStatus").textContent=`${t("contextPrepareError")} ${error.message}`;
  }
});
$("runContinuityCheck").addEventListener("click",()=>{
  if(!activeDramaSeriesId)return;
  try{
    continuityIssues=validateContinuity(dramaStore,activeDramaSeriesId);
    renderContinuityIssues();
    $("continuityStatus").textContent=t("continuityCompleted");
  }catch(error){
    $("continuityStatus").textContent=`${t("sessionOperationError")} ${error.message}`;
  }
});
$("language").addEventListener("change",e=>setLanguage(e.target.value));
$("closeModal").addEventListener("click",()=>{$("generationForm").style.display="";closeStudio();});
$("studioModal").addEventListener("click",e=>{if(e.target===$("studioModal")){$("generationForm").style.display="";closeStudio();}});
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("uploadZone").addEventListener("click",()=> $("referenceImage").click());
$("referenceImage").addEventListener("change",e=>{
  const file=e.target.files?.[0]; if(!file)return;
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)){ $("apiMessage").textContent=t("uploadError");return;}
  if(file.size>5*1024*1024){ $("apiMessage").textContent=t("uploadTooLarge");e.target.value="";return;}
  const img=$("uploadPreview");img.src=URL.createObjectURL(file);img.hidden=false;
});
$("generationForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const prompt=$("prompt").value.trim();
  if(!prompt){$("apiMessage").textContent=t("promptRequired");return;}
  const button=e.submitter;button.disabled=true;
  $("generatedImage").hidden=true;
  $("downloadImage").hidden=true;
  $("resultPlaceholder").hidden=false;
  $("apiMessage").textContent="Connexion au moteur IA...";
  try{
    const response=await fetch("/api/generate",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        type:currentType,
        prompt,
        aspect:$("aspect").value,
        style:$("style").value
      })
    });
    const data=await response.json();

    if(!response.ok || !data.success){
      throw new Error(data.message||t("providerMissing"));
    }

    if(data.type==="image" && data.image){
      $("generatedImage").src=data.image;
      $("downloadImage").href=data.image;
      $("generatedImage").hidden=false;
      $("downloadImage").hidden=false;
      $("resultPlaceholder").hidden=true;
      $("apiMessage").textContent="Image générée avec succès par Pixora AI.";
    }else{
      throw new Error("Le résultat du moteur est incomplet.");
    }
  }catch(error){
    $("apiMessage").textContent=error.message||t("providerMissing");
  }finally{
    button.disabled=false;
  }
});
fetch("/api/status").then(r=>r.json()).then(data=>{
  if(data.imageGeneration==="ready")$("imageStatus").textContent="Connected";
  if(data.videoGeneration==="ready")$("videoStatus").textContent="Connected";
}).catch(()=>{});
setLanguage("fr");
