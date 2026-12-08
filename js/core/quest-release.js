// Authoritative release metadata. VERSION.txt and package.json are checked mirrors.
(() => {
  const release = Object.freeze({version: '3.4.1', cacheRevision: 'visual-evolution-phase2-1'});
  (typeof window !== 'undefined' ? window : self).QuestRelease = release;
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
    // A shared owner credit belongs to menus, endings and story controls, never the playfield.
    document.querySelectorAll('.titleMenuCard,#openingCard,#journal,#pauseMenu,#completeScreen .card,#endingCard,#trailheadCard,#originStory .storyControls').forEach(panel => {
      if(panel.querySelector('.questOwnership'))return;
      const credit=document.createElement('small');credit.className='questOwnership';credit.textContent='3Dudes1Life Creative';panel.append(credit);if(!panel.classList.contains('storyControls')&&!panel.querySelector('.questGameTitle,.questBrandLine')){const brand=document.createElement('p');brand.className='questBrandLine';brand.textContent='3Dudes1Life: The Quest';panel.prepend(brand);}
    });
    document.querySelectorAll('[data-release-version]').forEach(el => { el.textContent = 'v' + release.version; });
  });
})();
