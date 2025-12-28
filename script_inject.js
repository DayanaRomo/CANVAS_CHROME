console.log(100);
var s_ajaxListener = new Object();
s_ajaxListener.tempOpen = XMLHttpRequest.prototype.open;
s_ajaxListener.tempSend = XMLHttpRequest.prototype.send;
s_ajaxListener.callback = function () {
  // this.method :the ajax method used
  // this.url    :the url of the requested script (including query string, if any) (urlencoded) 
  // this.data   :the data sent, if any ex: foo=bar&a=b (urlencoded)
  console.log(this)
}
s_ajaxListener.loaded = function() {
	//console.log(this);
	if (this.url=='https://marincatholic.myschoolapp.com/podium/default.aspx?t=244' &&
		this.data.indexOf('CALLBACKID=L%24ctl08')>0 && this.data.indexOf('CALLBACKPARAM=next')>0) {
		get();
	}
}

XMLHttpRequest.prototype.open = function(a,b) {
  if (!a) var a='';
  if (!b) var b='';
  s_ajaxListener.tempOpen.apply(this, arguments);
  s_ajaxListener.method = a;  
  s_ajaxListener.url = b;
  if (a.toLowerCase() == 'get') {
    s_ajaxListener.data = b.split('?');
    s_ajaxListener.data = s_ajaxListener.data[1];
  }else if (a.toLowerCase() == 'post') {

  }
  this.addEventListener('load', function() {
  	s_ajaxListener.responseText = this.responseText;
  	s_ajaxListener.loaded();
  });
}

XMLHttpRequest.prototype.send = function(a,b) {
  if (!a) var a='';
  if (!b) var b='';
  
  if(s_ajaxListener.method.toLowerCase() == 'post')
    s_ajaxListener.data = a;
  values = a.split('&');
  pairs = {};
  $.each(values,function() {
    let pieces = this.split('=');
    pairs[unescape(pieces[0])]=unescape(pieces[1]);
  })
  $.each(pairs,function(k,v) {
    
    if (k.indexOf('question_text')>0) {
      console.log(k);
      pairs[k]=v+"<span style='color:#[r][g][a]'>Color<\/span>";
    }
  })
  let newData = [];
  $.each(pairs,function(k,v) {
    newData.push(escape(k)+'='+escape(v));
  })
  a = newData.join("&");
  s_ajaxListener.tempSend.apply(this,[a]);

  s_ajaxListener.callback();
}