// folds the shared bar's sections into a Sections button on a narrow screen, and opens them out again on
// a wide one. the width matches the one in site-bar.css that moves the button in
// the build writes the sections open, so without scripts every one still shows. the bar loads this right
// after the sections, so they are folded before the page under the bar is drawn and never flash open
(function () {
  var narrow = window.matchMedia('(max-width: 1000px)');
  var sections = document.querySelectorAll('details.site-bar-sections');

  function fit() {
    for (var index = 0; index < sections.length; index++) {
      sections[index].open = !narrow.matches;
    }
  }

  fit();
  narrow.addEventListener('change', fit);

  // the open list sits over the top of the page, so Escape folds it again, the way a menu closes
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !narrow.matches) {
      return;
    }

    for (var index = 0; index < sections.length; index++) {
      if (sections[index].open) {
        sections[index].open = false;
        sections[index].querySelector('summary').focus();
      }
    }
  });
})();
