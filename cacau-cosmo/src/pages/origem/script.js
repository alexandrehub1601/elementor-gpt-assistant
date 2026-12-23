/* fotos da Origem: se o endereço mudar, procura na Mídia pelo nome */
(function(){
  function busca(img){
    if(img._cc) return; img._cc=1;
    var nome=img.getAttribute('data-foto'); if(!nome||!window.fetch) return;
    fetch('/wp-json/wp/v2/media?search='+encodeURIComponent(nome)+'&per_page=20&_fields=source_url')
      .then(function(r){return r.ok?r.json():[]})
      .then(function(l){
        var re=new RegExp('/'+nome+'(-\\d+)?\\.(jpe?g|png|webp)$','i');
        var u=(l||[]).map(function(m){return m.source_url}).filter(function(u){return re.test(u)})[0];
        if(u) img.src=u;
      }).catch(function(){});
  }
  document.querySelectorAll('img[data-foto]').forEach(function(i){
    if(i.complete&&!i.naturalWidth) busca(i); else i.addEventListener('error',function(){busca(i)});
  });
})();
