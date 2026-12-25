/* Savely translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SavelyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Savely: save for what matters, on time',
      tagline: 'Save for what matters, on time',
      skipLink: 'Skip to content', sections: 'Sections', language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saveFailed: 'Could not save on this device',
      edit: 'Edit', delete: 'Delete', tabGoals: 'Goals', tabPlan: 'Plan', tabStats: 'Insights',

      welcomeTitle: 'Know what to put aside, and when you will get there',
      welcomeHint: 'Add what you are saving for and when you want it. Savely works out what to put aside each month, watches your pace, and tells you the day you will get there.',
      pitch1: 'What each goal needs per month, week and day to make its date',
      pitch2: 'A finish date from your real pace, and "what if I saved more?"',
      pitch3: 'One monthly budget shared fairly between all your goals',
      pitch4: 'The 52-week and 100-envelope challenges, ready to tick off',
      addFirstGoal: 'Add a goal', trySample: 'Try with sample goals',
      privacyNote: 'Everything stays on this device. No account, no bank link, no tracking.',
      sampleLoaded: 'Sample goals added',

      goalsTitle: 'Your goals', savedOf: '{saved} of {target}', savedThisMonth: '{amount} saved this month',
      activeTitle: 'Saving for', doneTitle: 'Reached', archivedTitle: 'Archived', showArchived: 'Show archived', hideArchived: 'Hide archived',
      newGoal: 'New goal', addMoney: 'Add money', takeOut: 'Take out', leftToGo: '{amount} to go', byDate: 'by {date}',
      needPerMonth: '{amount} a month to make it',
      goalsN: { one: '1 goal', other: '{n} goals' },
      status_done: 'Reached', status_noDate: 'No date', status_late: 'Date passed', status_notStarted: 'Not started',
      status_ahead: 'Ahead', status_onTrack: 'On track', status_behind: 'Behind',

      back: 'All goals',
      line_done: 'Goal reached. Well done!',
      line_noDate: 'No date set. Add one to see what it takes each month.',
      line_late: 'The date has passed with {left} to go. Pick a new date or keep going.',
      line_notStarted: 'Put {amount} aside this month to start on plan.',
      line_ahead: 'Ahead of plan: a steady plan would have {expected} by now.',
      line_onTrack: 'Right on plan: a steady plan would have {expected} by now.',
      line_behind: 'Behind plan: a steady plan would have {expected} by now.',
      needTitle: 'To make it by {date}', perDay: 'a day', perWeek: 'a week', perMonth: 'a month',
      daysLeftN: { one: '1 day left', other: '{n} days left' },
      paceTitle: 'Your pace', paceLine: 'You put aside about {amount} a month (last 3 months).', paceNone: 'Nothing added in the last 3 months yet.',
      forecastLine: 'At this pace you get there on {date} ({when}).', forecastBefore: 'That is before your date.', forecastAfter: 'That is after your date of {due}.',
      whatIfTitle: 'What if I saved', whatIfLabel: 'each month', whatIfResult: 'You would get there on {date} ({when}).', whatIfNever: 'Enter an amount to see when you would get there.',
      inMonthsN: { one: 'in 1 month', other: 'in {n} months' }, underMonth: 'in less than a month',
      chartTitle: 'Saved over time', historyTitle: 'History', noHistory: 'Nothing added yet.', opening: 'Already saved', targetLine: 'Target',
      archive: 'Archive', unarchive: 'Restore', deleteGoal: 'Delete goal', shareProgress: 'Share progress', copied: 'Copied',
      deleteGoalQ: 'Delete {name}?', deleteGoalHint: 'Its whole history goes too. You can undo straight after.',
      goalDeleted: '{name} deleted', archived: '{name} archived', unarchived: '{name} restored', entryDeleted: 'Entry removed', deleteEntry: 'Remove entry',
      shareLine: '{name}: {saved} of {target} ({pct})', shareDue: 'Target date: {date}', shareLeft: '{amount} to go',

      kind_weeks52: '52-week challenge', kind_envelopes: '100-envelope challenge',
      kindHint_weeks52: 'Week 1 saves the amount below, week 2 twice as much, and so on up to week 52.',
      kindHint_envelopes: '100 envelopes holding 1 to 100 times the amount below, opened in a random order.',
      baseLabel_weeks52: 'Week 1 amount', baseLabel_envelopes: 'Smallest envelope', reverse: 'Biggest weeks first',
      challengeTotal: 'Total: {total}', weekN: 'Week {n}', stepsDone: '{done} of {total} done',
      thisWeek: 'This is week {n}: {amount}.', nextEnvelope: 'Next envelope: {amount}.', tickHint: 'Tap a box once the money is put aside. Tap it again to undo.',

      addMoneyTitle: 'Add money to {name}', takeOutTitle: 'Take money out of {name}', amount: 'Amount', date: 'Date', note: 'Note',
      notePh: 'Optional, e.g. salary', takeOutNotePh: 'Optional, e.g. car repair', useNeed: 'What this month needs: {amount}',
      badAmount: 'Enter an amount above zero', tooMuch: 'There is only {amount} in this goal', badDate: 'Pick a valid date',
      addedToast: '{amount} added to {name}', takenToast: '{amount} taken out of {name}',
      milestone25: 'A quarter of the way to {name}!', milestone50: 'Half way to {name}!', milestone75: 'Three quarters of the way to {name}!', milestone100: 'You reached your goal: {name}!',

      newGoalTitle: 'New goal', editGoalTitle: 'Edit goal', startFrom: 'Start from', blankGoal: 'My own goal',
      tpl_emergency: 'Emergency fund', tpl_trip: 'Trip', tpl_phone: 'New phone', tpl_laptop: 'Laptop', tpl_car: 'Car', tpl_home: 'Home',
      tpl_wedding: 'Wedding', tpl_umrah: 'Umrah', tpl_studies: 'Studies', tpl_gifts: 'Gifts',
      goalName: 'Name', goalNamePh: 'e.g. Summer trip', target: 'Target amount', currency: 'Currency',
      dueDate: 'Target date', dueHint: 'Optional. With a date, Savely works out what to put aside each month.',
      startAmount: 'Already saved', startHint: 'Money you have already put aside for this.',
      priority: 'Priority', prio_1: 'Low', prio_2: 'Normal', prio_3: 'High', icon: 'Icon', colour: 'Colour', notes: 'Notes',
      needName: 'Give the goal a name', needTarget: 'Enter a target above zero', dueAfter: 'Pick a date after today', targetBelowSaved: 'The target is below what is already saved ({amount})',
      goalAdded: '{name} added', goalSaved: 'Changes saved',
      icon_piggy: 'Piggy bank', icon_shield: 'Shield', icon_plane: 'Plane', icon_home: 'House', icon_car: 'Car', icon_phone: 'Phone', icon_laptop: 'Laptop',
      icon_ring: 'Ring', icon_school: 'Graduation cap', icon_gift: 'Gift', icon_kaaba: 'Kaaba', icon_baby: 'Baby', icon_heart: 'Heart', icon_star: 'Star',
      colour_teal: 'Teal', colour_gold: 'Gold', colour_coral: 'Coral', colour_plum: 'Plum', colour_sky: 'Sky', colour_leaf: 'Leaf', colour_rose: 'Rose', colour_slate: 'Slate',

      planTitle: 'Monthly plan', planHint: 'How much can you put aside each month? Savely shares it between your goals.',
      budget: 'Each month', splitLabel: 'Share it', split_needs: 'Dates first', split_priority: 'By priority', split_even: 'Evenly',
      splitHint_needs: 'Goals with a date get what they need this month, nearest date first. The rest is shared by priority.',
      splitHint_priority: 'High priority goals get four shares, normal ones two, low ones one.',
      splitHint_even: 'Every unfinished goal gets the same share.',
      planNeed: 'needs {amount}', planShort: '{amount} short of what your dates need this month.', planCovered: 'This covers what every dated goal needs this month.',
      planUnused: '{amount} left over: every goal has all it needs.', planEmpty: 'No unfinished goals in {currency} yet.', noBudget: 'Enter an amount to see the split.',
      applyPlan: 'Put it aside now', planAppliedN: { one: '{amount} added to 1 goal', other: '{amount} added to {n} goals' },
      otherCurrencies: 'Goals in other currencies are not part of this plan: {list}.', upcomingTitle: 'Coming dates', noUpcoming: 'No goal has a date yet.',

      statsTitle: 'Insights', tileSaved: 'saved in {currency}', tileMonth: 'this month', tileDone: 'goals reached',
      streakN: { one: 'month in a row', other: 'months in a row' },
      monthsChart: 'Money in and out by month', inLabel: 'In', outLabel: 'Out', allEntries: 'All entries', filterAll: 'All goals', exportCSV: 'Export CSV', noEntries: 'No entries yet.',

      theme: 'Theme', theme_system: 'Device', theme_light: 'Light', theme_dark: 'Dark',
      mainCurrency: 'Main currency', currencyHint: 'Used for new goals and the monthly plan.',
      dataTitle: 'Your data', exportData: 'Save a backup', importData: 'Restore a backup', importDone: 'Backup restored', importBad: 'That file is not a Savely backup',
      eraseAll: 'Erase everything', eraseQ: 'Erase all goals and history?', eraseHint: 'Save a backup first if you are not sure. You can undo straight after.', erased: 'Everything erased',
      keysTitle: 'Keyboard', keysHint: 'N new goal, G goals, P plan, I insights, Esc closes a dialog'
    },

    fr: {
      pageTitle: 'Savely : épargner pour ce qui compte, à temps',
      tagline: 'Épargner pour ce qui compte, à temps',
      skipLink: 'Aller au contenu', sections: 'Sections', language: 'Langue', toggleTheme: 'Passer en clair ou sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saveFailed: 'Impossible d’enregistrer sur cet appareil',
      edit: 'Modifier', delete: 'Supprimer', tabGoals: 'Objectifs', tabPlan: 'Plan', tabStats: 'Bilan',

      welcomeTitle: 'Sachez quoi mettre de côté, et quand vous y arriverez',
      welcomeHint: 'Ajoutez ce pour quoi vous épargnez et pour quand. Savely calcule ce qu’il faut mettre de côté chaque mois, suit votre rythme et vous donne le jour où vous y serez.',
      pitch1: 'Ce que chaque objectif demande par mois, semaine et jour pour tenir sa date',
      pitch2: 'Une date d’arrivée tirée de votre vrai rythme, et « et si j’épargnais plus ? »',
      pitch3: 'Un budget mensuel partagé équitablement entre tous vos objectifs',
      pitch4: 'Les défis des 52 semaines et des 100 enveloppes, prêts à cocher',
      addFirstGoal: 'Ajouter un objectif', trySample: 'Essayer avec des exemples',
      privacyNote: 'Tout reste sur cet appareil. Pas de compte, pas de lien bancaire, pas de pistage.',
      sampleLoaded: 'Objectifs d’exemple ajoutés',

      goalsTitle: 'Vos objectifs', savedOf: '{saved} sur {target}', savedThisMonth: '{amount} épargnés ce mois-ci',
      activeTitle: 'En cours', doneTitle: 'Atteints', archivedTitle: 'Archivés', showArchived: 'Voir les archivés', hideArchived: 'Masquer les archivés',
      newGoal: 'Nouvel objectif', addMoney: 'Ajouter', takeOut: 'Retirer', leftToGo: 'encore {amount}', byDate: 'pour le {date}',
      needPerMonth: '{amount} par mois pour y arriver',
      goalsN: { one: '{n} objectif', other: '{n} objectifs' },
      status_done: 'Atteint', status_noDate: 'Sans date', status_late: 'Date passée', status_notStarted: 'Pas commencé',
      status_ahead: 'En avance', status_onTrack: 'Dans les temps', status_behind: 'En retard',

      back: 'Tous les objectifs',
      line_done: 'Objectif atteint. Bravo !',
      line_noDate: 'Pas de date. Ajoutez-en une pour voir ce qu’il faut chaque mois.',
      line_late: 'La date est passée et il reste {left}. Choisissez une nouvelle date ou continuez.',
      line_notStarted: 'Mettez {amount} de côté ce mois-ci pour démarrer dans les temps.',
      line_ahead: 'En avance : un rythme régulier en serait à {expected}.',
      line_onTrack: 'Pile dans les temps : un rythme régulier en serait à {expected}.',
      line_behind: 'En retard : un rythme régulier en serait à {expected}.',
      needTitle: 'Pour y arriver le {date}', perDay: 'par jour', perWeek: 'par semaine', perMonth: 'par mois',
      daysLeftN: { one: '{n} jour restant', other: '{n} jours restants' },
      paceTitle: 'Votre rythme', paceLine: 'Vous mettez environ {amount} de côté par mois (3 derniers mois).', paceNone: 'Rien d’ajouté ces 3 derniers mois.',
      forecastLine: 'À ce rythme, vous y serez le {date} ({when}).', forecastBefore: 'C’est avant votre date.', forecastAfter: 'C’est après votre date du {due}.',
      whatIfTitle: 'Et si j’épargnais', whatIfLabel: 'par mois', whatIfResult: 'Vous y seriez le {date} ({when}).', whatIfNever: 'Saisissez un montant pour voir quand vous y seriez.',
      inMonthsN: { one: 'dans {n} mois', other: 'dans {n} mois' }, underMonth: 'en moins d’un mois',
      chartTitle: 'Épargne dans le temps', historyTitle: 'Historique', noHistory: 'Rien d’ajouté pour l’instant.', opening: 'Déjà épargné', targetLine: 'Objectif',
      archive: 'Archiver', unarchive: 'Restaurer', deleteGoal: 'Supprimer l’objectif', shareProgress: 'Partager', copied: 'Copié',
      deleteGoalQ: 'Supprimer {name} ?', deleteGoalHint: 'Tout son historique part aussi. Vous pouvez annuler juste après.',
      goalDeleted: '{name} supprimé', archived: '{name} archivé', unarchived: '{name} restauré', entryDeleted: 'Ligne supprimée', deleteEntry: 'Supprimer la ligne',
      shareLine: '{name} : {saved} sur {target} ({pct})', shareDue: 'Date visée : {date}', shareLeft: 'Encore {amount}',

      kind_weeks52: 'Défi des 52 semaines', kind_envelopes: 'Défi des 100 enveloppes',
      kindHint_weeks52: 'La semaine 1 met de côté le montant ci-dessous, la semaine 2 le double, et ainsi de suite jusqu’à la semaine 52.',
      kindHint_envelopes: '100 enveloppes de 1 à 100 fois le montant ci-dessous, ouvertes dans le désordre.',
      baseLabel_weeks52: 'Montant de la semaine 1', baseLabel_envelopes: 'Plus petite enveloppe', reverse: 'Les plus grosses semaines d’abord',
      challengeTotal: 'Total : {total}', weekN: 'Semaine {n}', stepsDone: '{done} sur {total} faits',
      thisWeek: 'Nous sommes en semaine {n} : {amount}.', nextEnvelope: 'Prochaine enveloppe : {amount}.', tickHint: 'Touchez une case une fois l’argent mis de côté. Touchez-la à nouveau pour annuler.',

      addMoneyTitle: 'Ajouter à {name}', takeOutTitle: 'Retirer de {name}', amount: 'Montant', date: 'Date', note: 'Note',
      notePh: 'Facultatif, ex. salaire', takeOutNotePh: 'Facultatif, ex. réparation voiture', useNeed: 'Ce que demande ce mois : {amount}',
      badAmount: 'Saisissez un montant supérieur à zéro', tooMuch: 'Il n’y a que {amount} dans cet objectif', badDate: 'Choisissez une date valide',
      addedToast: '{amount} ajoutés à {name}', takenToast: '{amount} retirés de {name}',
      milestone25: 'Un quart du chemin vers {name} !', milestone50: 'À mi-chemin de {name} !', milestone75: 'Aux trois quarts de {name} !', milestone100: 'Objectif atteint : {name} !',

      newGoalTitle: 'Nouvel objectif', editGoalTitle: 'Modifier l’objectif', startFrom: 'Partir de', blankGoal: 'Mon propre objectif',
      tpl_emergency: 'Épargne de précaution', tpl_trip: 'Voyage', tpl_phone: 'Nouveau téléphone', tpl_laptop: 'Ordinateur', tpl_car: 'Voiture', tpl_home: 'Logement',
      tpl_wedding: 'Mariage', tpl_umrah: 'Omra', tpl_studies: 'Études', tpl_gifts: 'Cadeaux',
      goalName: 'Nom', goalNamePh: 'ex. Voyage d’été', target: 'Montant visé', currency: 'Devise',
      dueDate: 'Date visée', dueHint: 'Facultatif. Avec une date, Savely calcule ce qu’il faut mettre de côté chaque mois.',
      startAmount: 'Déjà épargné', startHint: 'L’argent déjà mis de côté pour cela.',
      priority: 'Priorité', prio_1: 'Basse', prio_2: 'Normale', prio_3: 'Haute', icon: 'Icône', colour: 'Couleur', notes: 'Notes',
      needName: 'Donnez un nom à l’objectif', needTarget: 'Saisissez un montant supérieur à zéro', dueAfter: 'Choisissez une date après aujourd’hui', targetBelowSaved: 'Le montant est inférieur à ce qui est déjà épargné ({amount})',
      goalAdded: '{name} ajouté', goalSaved: 'Modifications enregistrées',
      icon_piggy: 'Tirelire', icon_shield: 'Bouclier', icon_plane: 'Avion', icon_home: 'Maison', icon_car: 'Voiture', icon_phone: 'Téléphone', icon_laptop: 'Ordinateur',
      icon_ring: 'Bague', icon_school: 'Toque de diplômé', icon_gift: 'Cadeau', icon_kaaba: 'Kaaba', icon_baby: 'Bébé', icon_heart: 'Cœur', icon_star: 'Étoile',
      colour_teal: 'Sarcelle', colour_gold: 'Or', colour_coral: 'Corail', colour_plum: 'Prune', colour_sky: 'Ciel', colour_leaf: 'Feuille', colour_rose: 'Rose', colour_slate: 'Ardoise',

      planTitle: 'Plan mensuel', planHint: 'Combien pouvez-vous mettre de côté chaque mois ? Savely le répartit entre vos objectifs.',
      budget: 'Chaque mois', splitLabel: 'Répartir', split_needs: 'Dates d’abord', split_priority: 'Par priorité', split_even: 'À parts égales',
      splitHint_needs: 'Les objectifs datés reçoivent ce qu’il leur faut ce mois-ci, la date la plus proche d’abord. Le reste est partagé par priorité.',
      splitHint_priority: 'Les objectifs prioritaires reçoivent quatre parts, les normaux deux, les secondaires une.',
      splitHint_even: 'Chaque objectif en cours reçoit la même part.',
      planNeed: 'besoin : {amount}', planShort: 'Il manque {amount} pour ce que vos dates demandent ce mois-ci.', planCovered: 'Cela couvre ce que chaque objectif daté demande ce mois-ci.',
      planUnused: 'Il reste {amount} : chaque objectif a tout ce qu’il lui faut.', planEmpty: 'Aucun objectif en cours en {currency} pour l’instant.', noBudget: 'Saisissez un montant pour voir la répartition.',
      applyPlan: 'Le mettre de côté maintenant', planAppliedN: { one: '{amount} ajoutés à {n} objectif', other: '{amount} ajoutés à {n} objectifs' },
      otherCurrencies: 'Les objectifs dans d’autres devises ne font pas partie de ce plan : {list}.', upcomingTitle: 'Prochaines dates', noUpcoming: 'Aucun objectif n’a encore de date.',

      statsTitle: 'Bilan', tileSaved: 'épargnés en {currency}', tileMonth: 'ce mois-ci', tileDone: 'objectifs atteints',
      streakN: { one: 'mois d’affilée', other: 'mois d’affilée' },
      monthsChart: 'Entrées et sorties par mois', inLabel: 'Entrées', outLabel: 'Sorties', allEntries: 'Toutes les lignes', filterAll: 'Tous les objectifs', exportCSV: 'Exporter en CSV', noEntries: 'Aucune ligne pour l’instant.',

      theme: 'Thème', theme_system: 'Appareil', theme_light: 'Clair', theme_dark: 'Sombre',
      mainCurrency: 'Devise principale', currencyHint: 'Utilisée pour les nouveaux objectifs et le plan mensuel.',
      dataTitle: 'Vos données', exportData: 'Enregistrer une sauvegarde', importData: 'Restaurer une sauvegarde', importDone: 'Sauvegarde restaurée', importBad: 'Ce fichier n’est pas une sauvegarde Savely',
      eraseAll: 'Tout effacer', eraseQ: 'Effacer tous les objectifs et l’historique ?', eraseHint: 'Enregistrez une sauvegarde d’abord si vous hésitez. Vous pouvez annuler juste après.', erased: 'Tout est effacé',
      keysTitle: 'Clavier', keysHint: 'N nouvel objectif, G objectifs, P plan, I bilan, Échap ferme une fenêtre'
    },

    ar: {
      pageTitle: 'Savely: ادّخر لما يهمّك، في الوقت المناسب',
      tagline: 'ادّخر لما يهمّك، في الوقت المناسب',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', language: 'اللغة', toggleTheme: 'التبديل بين الفاتح والداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تمّ التراجع', save: 'حفظ', saveFailed: 'تعذّر الحفظ على هذا الجهاز',
      edit: 'تعديل', delete: 'حذف', tabGoals: 'الأهداف', tabPlan: 'الخطة', tabStats: 'الإحصاءات',

      welcomeTitle: 'اعرف كم تدّخر، ومتى تصل إلى هدفك',
      welcomeHint: 'أضف ما تدّخر من أجله وموعده. يحسب Savely ما يجب أن تضعه جانبًا كل شهر، ويتابع وتيرتك، ويخبرك باليوم الذي تصل فيه.',
      pitch1: 'ما يحتاجه كل هدف في الشهر والأسبوع واليوم ليبلغ موعده',
      pitch2: 'تاريخ الوصول بحسب وتيرتك الفعلية، و«ماذا لو ادّخرت أكثر؟»',
      pitch3: 'ميزانية شهرية واحدة تُوزَّع بعدل على كل أهدافك',
      pitch4: 'تحدّي الـ52 أسبوعًا وتحدّي الـ100 ظرف، جاهزان للتأشير',
      addFirstGoal: 'أضف هدفًا', trySample: 'جرّب بأهداف نموذجية',
      privacyNote: 'كل شيء يبقى على هذا الجهاز. لا حساب، ولا ربط بالبنك، ولا تتبّع.',
      sampleLoaded: 'أُضيفت أهداف نموذجية',

      goalsTitle: 'أهدافك', savedOf: '{saved} من {target}', savedThisMonth: 'ادّخرت {amount} هذا الشهر',
      activeTitle: 'قيد الادّخار', doneTitle: 'تحقّقت', archivedTitle: 'المؤرشفة', showArchived: 'إظهار المؤرشفة', hideArchived: 'إخفاء المؤرشفة',
      newGoal: 'هدف جديد', addMoney: 'إضافة مبلغ', takeOut: 'سحب', leftToGo: 'يتبقّى {amount}', byDate: 'قبل {date}',
      needPerMonth: '{amount} شهريًا لبلوغه',
      goalsN: { zero: 'لا أهداف', one: 'هدف واحد', two: 'هدفان', few: '{n} أهداف', many: '{n} هدفًا', other: '{n} هدف' },
      status_done: 'تحقّق', status_noDate: 'بلا موعد', status_late: 'فات الموعد', status_notStarted: 'لم يبدأ',
      status_ahead: 'متقدّم', status_onTrack: 'في الموعد', status_behind: 'متأخّر',

      back: 'كل الأهداف',
      line_done: 'تحقّق الهدف. أحسنت!',
      line_noDate: 'لا موعد محدّد. أضف موعدًا لترى ما يلزم كل شهر.',
      line_late: 'فات الموعد ويتبقّى {left}. اختر موعدًا جديدًا أو واصل الادّخار.',
      line_notStarted: 'ضع {amount} جانبًا هذا الشهر لتبدأ وفق الخطة.',
      line_ahead: 'متقدّم على الخطة: الوتيرة المنتظمة كانت ستبلغ {expected} الآن.',
      line_onTrack: 'وفق الخطة تمامًا: الوتيرة المنتظمة كانت ستبلغ {expected} الآن.',
      line_behind: 'متأخّر عن الخطة: الوتيرة المنتظمة كانت ستبلغ {expected} الآن.',
      needTitle: 'لبلوغه في {date}', perDay: 'يوميًا', perWeek: 'أسبوعيًا', perMonth: 'شهريًا',
      daysLeftN: { zero: 'لم يبقَ أي يوم', one: 'بقي يوم واحد', two: 'بقي يومان', few: 'بقيت {n} أيام', many: 'بقي {n} يومًا', other: 'بقي {n} يوم' },
      paceTitle: 'وتيرتك', paceLine: 'تضع جانبًا نحو {amount} شهريًا (آخر 3 أشهر).', paceNone: 'لم تُضف شيئًا في آخر 3 أشهر بعد.',
      forecastLine: 'بهذه الوتيرة تصل في {date} ({when}).', forecastBefore: 'هذا قبل موعدك.', forecastAfter: 'هذا بعد موعدك في {due}.',
      whatIfTitle: 'ماذا لو ادّخرت', whatIfLabel: 'كل شهر', whatIfResult: 'كنت ستصل في {date} ({when}).', whatIfNever: 'أدخل مبلغًا لترى متى تصل.',
      inMonthsN: { zero: 'خلال أقل من شهر', one: 'بعد شهر واحد', two: 'بعد شهرين', few: 'بعد {n} أشهر', many: 'بعد {n} شهرًا', other: 'بعد {n} شهر' }, underMonth: 'خلال أقل من شهر',
      chartTitle: 'المدّخرات عبر الزمن', historyTitle: 'السجلّ', noHistory: 'لم تُضف شيئًا بعد.', opening: 'مدّخر مسبقًا', targetLine: 'الهدف',
      archive: 'أرشفة', unarchive: 'استعادة', deleteGoal: 'حذف الهدف', shareProgress: 'مشاركة التقدّم', copied: 'نُسخ',
      deleteGoalQ: 'حذف {name}؟', deleteGoalHint: 'سيُحذف سجلّه كاملًا أيضًا. يمكنك التراجع مباشرة بعد ذلك.',
      goalDeleted: 'حُذف {name}', archived: 'أُرشف {name}', unarchived: 'استُعيد {name}', entryDeleted: 'حُذف السطر', deleteEntry: 'حذف السطر',
      shareLine: '{name}: {saved} من {target} ({pct})', shareDue: 'الموعد: {date}', shareLeft: 'يتبقّى {amount}',

      kind_weeks52: 'تحدّي الـ52 أسبوعًا', kind_envelopes: 'تحدّي الـ100 ظرف',
      kindHint_weeks52: 'في الأسبوع الأول تدّخر المبلغ أدناه، وفي الثاني ضعفه، وهكذا حتى الأسبوع 52.',
      kindHint_envelopes: '100 ظرف فيها من مرة إلى 100 مرة المبلغ أدناه، تُفتح بترتيب عشوائي.',
      baseLabel_weeks52: 'مبلغ الأسبوع الأول', baseLabel_envelopes: 'أصغر ظرف', reverse: 'الأسابيع الكبيرة أولًا',
      challengeTotal: 'المجموع: {total}', weekN: 'الأسبوع {n}', stepsDone: 'أُنجز {done} من {total}',
      thisWeek: 'نحن في الأسبوع {n}: {amount}.', nextEnvelope: 'الظرف التالي: {amount}.', tickHint: 'المس المربع بعد أن تضع المال جانبًا. المسه مرة أخرى للتراجع.',

      addMoneyTitle: 'إضافة مبلغ إلى {name}', takeOutTitle: 'سحب مبلغ من {name}', amount: 'المبلغ', date: 'التاريخ', note: 'ملاحظة',
      notePh: 'اختياري، مثل: الراتب', takeOutNotePh: 'اختياري، مثل: تصليح السيارة', useNeed: 'ما يحتاجه هذا الشهر: {amount}',
      badAmount: 'أدخل مبلغًا أكبر من صفر', tooMuch: 'في هذا الهدف {amount} فقط', badDate: 'اختر تاريخًا صحيحًا',
      addedToast: 'أُضيف {amount} إلى {name}', takenToast: 'سُحب {amount} من {name}',
      milestone25: 'قطعت ربع الطريق إلى {name}!', milestone50: 'قطعت نصف الطريق إلى {name}!', milestone75: 'قطعت ثلاثة أرباع الطريق إلى {name}!', milestone100: 'بلغت هدفك: {name}!',

      newGoalTitle: 'هدف جديد', editGoalTitle: 'تعديل الهدف', startFrom: 'ابدأ من', blankGoal: 'هدف خاص بي',
      tpl_emergency: 'صندوق الطوارئ', tpl_trip: 'سفر', tpl_phone: 'هاتف جديد', tpl_laptop: 'حاسوب محمول', tpl_car: 'سيارة', tpl_home: 'مسكن',
      tpl_wedding: 'زواج', tpl_umrah: 'عمرة', tpl_studies: 'دراسة', tpl_gifts: 'هدايا',
      goalName: 'الاسم', goalNamePh: 'مثل: سفر الصيف', target: 'المبلغ المستهدف', currency: 'العملة',
      dueDate: 'الموعد', dueHint: 'اختياري. مع الموعد يحسب Savely ما تضعه جانبًا كل شهر.',
      startAmount: 'مدّخر مسبقًا', startHint: 'المال الذي وضعته جانبًا لهذا الهدف من قبل.',
      priority: 'الأولوية', prio_1: 'منخفضة', prio_2: 'عادية', prio_3: 'عالية', icon: 'الرمز', colour: 'اللون', notes: 'ملاحظات',
      needName: 'أعطِ الهدف اسمًا', needTarget: 'أدخل مبلغًا أكبر من صفر', dueAfter: 'اختر تاريخًا بعد اليوم', targetBelowSaved: 'المبلغ المستهدف أقل مما ادّخرته ({amount})',
      goalAdded: 'أُضيف {name}', goalSaved: 'حُفظت التعديلات',
      icon_piggy: 'حصّالة', icon_shield: 'درع', icon_plane: 'طائرة', icon_home: 'منزل', icon_car: 'سيارة', icon_phone: 'هاتف', icon_laptop: 'حاسوب',
      icon_ring: 'خاتم', icon_school: 'قبعة تخرّج', icon_gift: 'هدية', icon_kaaba: 'الكعبة', icon_baby: 'رضيع', icon_heart: 'قلب', icon_star: 'نجمة',
      colour_teal: 'فيروزي', colour_gold: 'ذهبي', colour_coral: 'مرجاني', colour_plum: 'برقوقي', colour_sky: 'سماوي', colour_leaf: 'أخضر', colour_rose: 'وردي', colour_slate: 'رمادي',

      planTitle: 'الخطة الشهرية', planHint: 'كم تستطيع أن تضع جانبًا كل شهر؟ يوزّعه Savely على أهدافك.',
      budget: 'كل شهر', splitLabel: 'التوزيع', split_needs: 'المواعيد أولًا', split_priority: 'حسب الأولوية', split_even: 'بالتساوي',
      splitHint_needs: 'تأخذ الأهداف ذات الموعد ما تحتاجه هذا الشهر، الأقرب موعدًا أولًا. ويُوزَّع الباقي حسب الأولوية.',
      splitHint_priority: 'الأهداف ذات الأولوية العالية تأخذ أربع حصص، والعادية حصتين، والمنخفضة حصة واحدة.',
      splitHint_even: 'يأخذ كل هدف غير مكتمل الحصة نفسها.',
      planNeed: 'يحتاج {amount}', planShort: 'ينقص {amount} عمّا تحتاجه مواعيدك هذا الشهر.', planCovered: 'هذا يغطّي ما تحتاجه كل الأهداف ذات الموعد هذا الشهر.',
      planUnused: 'يتبقّى {amount}: كل هدف أخذ كل ما يحتاجه.', planEmpty: 'لا أهداف غير مكتملة بعملة {currency} بعد.', noBudget: 'أدخل مبلغًا لترى التوزيع.',
      applyPlan: 'ضعه جانبًا الآن', planAppliedN: { zero: 'لم يُضف شيء', one: 'أُضيف {amount} إلى هدف واحد', two: 'أُضيف {amount} إلى هدفين', few: 'أُضيف {amount} إلى {n} أهداف', many: 'أُضيف {amount} إلى {n} هدفًا', other: 'أُضيف {amount} إلى {n} هدف' },
      otherCurrencies: 'الأهداف بعملات أخرى ليست جزءًا من هذه الخطة: {list}.', upcomingTitle: 'المواعيد القادمة', noUpcoming: 'لا يوجد هدف بموعد بعد.',

      statsTitle: 'الإحصاءات', tileSaved: 'مدّخرة بعملة {currency}', tileMonth: 'هذا الشهر', tileDone: 'أهداف تحقّقت',
      streakN: { zero: 'أشهر متتالية', one: 'شهر متتالٍ', two: 'شهران متتاليان', few: 'أشهر متتالية', many: 'شهرًا متتاليًا', other: 'شهر متتالٍ' },
      monthsChart: 'الداخل والخارج حسب الشهر', inLabel: 'داخل', outLabel: 'خارج', allEntries: 'كل السطور', filterAll: 'كل الأهداف', exportCSV: 'تصدير CSV', noEntries: 'لا سطور بعد.',

      theme: 'المظهر', theme_system: 'حسب الجهاز', theme_light: 'فاتح', theme_dark: 'داكن',
      mainCurrency: 'العملة الرئيسية', currencyHint: 'تُستعمل للأهداف الجديدة وللخطة الشهرية.',
      dataTitle: 'بياناتك', exportData: 'حفظ نسخة احتياطية', importData: 'استعادة نسخة احتياطية', importDone: 'استُعيدت النسخة الاحتياطية', importBad: 'هذا الملف ليس نسخة احتياطية من Savely',
      eraseAll: 'مسح كل شيء', eraseQ: 'مسح كل الأهداف والسجلّ؟', eraseHint: 'احفظ نسخة احتياطية أولًا إن لم تكن متأكدًا. يمكنك التراجع مباشرة بعد ذلك.', erased: 'مُسح كل شيء',
      keysTitle: 'لوحة المفاتيح', keysHint: 'N هدف جديد، G الأهداف، P الخطة، I الإحصاءات، Esc يغلق النافذة'
    }
  };

  // Sample goals, so the app can be tried before adding your own.
  var SAMPLE = {
    en: { names: ['Emergency fund', 'Summer in Béjaïa', 'New laptop', 'Umrah', '52-week challenge'], notes: 'Three months of rent and bills.', salary: 'Salary', bonus: 'Bonus', repair: 'Car repair' },
    fr: { names: ['Épargne de précaution', 'Été à Béjaïa', 'Nouvel ordinateur', 'Omra', 'Défi des 52 semaines'], notes: 'Trois mois de loyer et de factures.', salary: 'Salaire', bonus: 'Prime', repair: 'Réparation voiture' },
    ar: { names: ['صندوق الطوارئ', 'صيف في بجاية', 'حاسوب جديد', 'عمرة', 'تحدّي الـ52 أسبوعًا'], notes: 'إيجار وفواتير ثلاثة أشهر.', salary: 'الراتب', bonus: 'منحة', repair: 'تصليح السيارة' }
  };

  var rules = {};
  function pluralForm(lang, n) {
    var loc = (LANGS[lang] || LANGS.en).locale;
    if (!rules[loc]) {
      try { rules[loc] = new Intl.PluralRules(loc); } catch (e) { rules[loc] = { select: function (x) { return x === 1 ? 'one' : 'other'; } }; }
    }
    return rules[loc].select(n);
  }

  function t(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = key in table ? table[key] : STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = vars && typeof vars.n === 'number' ? vars.n : 0;
      v = v[pluralForm(lang in STRINGS ? lang : 'en', n)] || v.other;
    }
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }

  function detect(list) {
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS[code]) return code;
    }
    return 'en';
  }

  function sample(lang) { return SAMPLE[lang] || SAMPLE.en; }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, detect: detect, sample: sample };
});
