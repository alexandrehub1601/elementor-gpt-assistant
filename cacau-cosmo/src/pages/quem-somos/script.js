/* fotos de fundo do Manifesto: procura na Mídia pelo nome */
(function(){
  function busca(el){
    var nome=el.getAttribute('data-foto'); if(!nome||!window.fetch) return;
    fetch('/wp-json/wp/v2/media?search='+encodeURIComponent(nome)+'&per_page=20&_fields=source_url')
      .then(function(r){return r.ok?r.json():[]})
      .then(function(l){
        var re=new RegExp('/'+nome+'(-\\d+)?\\.(jpe?g|png|webp)$','i');
        var u=(l||[]).map(function(m){return m.source_url}).filter(function(u){return re.test(u)})[0];
        if(u){ el.style.backgroundImage='url("'+u+'")'; el.classList.add('tem-foto'); }
      }).catch(function(){});
  }
  function ini(){ document.querySelectorAll('.mf-media[data-foto]').forEach(busca); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ini); else ini();
})();
