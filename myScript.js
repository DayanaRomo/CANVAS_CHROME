//version: 0.0.1
function ajaxGet(url,params,callback) {
    //console.log(url);
    var request = $.ajax({
        url: url,
        method: "GET"
    });
     
    request.done(function( json ) {
        callback(json, params)
    });
     
    request.fail(function( jqXHR, textStatus ) {
        console.log(jqXHR)
        alert( "Request failed: " + textStatus );
    });

}

function processUrl(url) {
    var vars = {};

    var hashes = url.slice(url.indexOf('?') + 1).split('&');
    for(var i = 0; i < hashes.length; i++)
    {
        hash = hashes[i].split('=');
        vars[hash[0]] = hash[1];
    }
    return vars;
}

function getUrlVars()
{
    var vars = {};
    var href = window.location.href.split('#')[0];

    var hashes = href.slice(href.indexOf('?') + 1).split('&');
    for(var i = 0; i < hashes.length; i++)
    {
        hash = hashes[i].split('=');
        vars[hash[0]] = hash[1];
    }
    return vars;
}

function getUrlVars2()
{
    var vars = [], hash;
    var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
    for(var i = 0; i < hashes.length; i++)
    {
        hash = hashes[i].split('=');
        vars.push(hash[0]);
        vars[hash[0]] = hash[1];
    }
    return vars;
}

var $gVar = {};

var v = getUrlVars();

function isPage(page) {

    var url = document.location.href;
    // var re = new RegExp("#academicclass\\/.*\\/"+ page);
    
    // if (url.search(re)>0) {
    //  return true;
    // }

    if (url.indexOf(page)>=0) {
        return true;
    }

    return false;

}

function injectTable(here) {
    var variables_url = chrome.runtime.getURL('/variables_table.html');

    $.get(variables_url, function(data) {

    })
}

let comboPromise = function (scope,csv) {
    return new Promise(function (myResolve, myReject) {

        let isCSV = false;
        let result = [];

        if (typeof(csv)=='undefined') {
            processFormulas(0,{},result);
        }else{
            isCSV = true;
            result = csv;
        }
        if (true) {
            //setTimeout(function() { myResolve(result,isCSV); }, 100);
            myResolve(result,isCSV);
        }else{
            myReject();
        }
    });        
}


function makeCombo(scope,csv) {
    
    let btn = scope.find('#canvasquiz_btn_generate');
    
    $gVar.result = [];
    //genProgress(btn);
    //myInterval = setInterval(function() { genProgress(btn)},500);

    btn.html('Generating <img src="'+load_gif+'" height="8">');
    btn.attr('disabled',true);
  
    // setTimeout(
    //     function() {
    //         comboPromise(scope,csv).then(
    //             function(result,isCSV) {
    //                 $gVar.result = result;
    //                 console.log($gVar)
    //                 //clearInterval(myInterval);
    //                 makeCombo2(scope,isCSV);
    //             },
    //             function() {
    //                 alert('error');
    //             }
    //         )
    //     },100)
    
    setTimeout(function() {
        let isCSV = false;
        let result = [];

        if (typeof(csv)=='undefined') {

            processFormulas(0,{},result);
//          
        }else{
            isCSV = true;
            result = csv;
        }
        $gVar.result = result;
   
        makeCombo2(scope,isCSV);
    },500)
  

}

function genProgress(btn) {

    btn.html("Generating...("+ $gVar.result.length +")");
    
}

function makeCombo2(scope,isCSV) {

    let btn = scope.find('#canvasquiz_btn_generate');
    var sel = scope.find('select.question_type');
    
    var tbl = scope.find('table.combinations');
    
    tbl.parent('div').show();
    var vars = [];
    //tbl.find('thead>tr>th')
    var vtr = scope.find('div.equation_content>table.variables>tbody>tr');
    
    var tr = $('<tr/>');
    $.each(vtr,function() {
        let vname = $(this).attr('data-name')
        vars.push(vname);
        let th = $('<th/>');
        th.attr('id','possible_solution_'+vname);
        th.append(vname);
        tr.append(th);
    });
    tr.append('<th class="final_answer" id="possible_solution_final">Final Answer</th>');
    tbl.find('thead').empty().append(tr);

    tbl.find('tbody').empty();

    var round = scope.find('table.formulas select.round').val();
    var tol = scope.find('input#tolerance_input').val().trim();

    //canvas impost a 200 max
    let ct = 0;
    
    $.each($gVar.result,function() {
        var row = this;
        var tr = $('<tr/>')
        $.each(vars,function(i,v) {
            let td = $('<td/>');
            
            //td.removeClass('final_answer')
            //get decimal places
            let dp = scope.find('tr[data-name='+v+']').find('select').val();
            let value = row[v];
            if (dp>0 && !isCSV) {
                value = parseFloat(value.toFixed(dp));
            }
            td.attr('aria-labelledby','possible_solution_'+v);
            td.html(value);
            
            tr.append(td);
        });

        let td = $('<td/>');
        td.attr('aria-labelledby','possible_solution_final');
        td.addClass('final_answer');
        
        if (!isCSV) {
            td.html(parseFloat(getAns(row)).toFixed(round));
        }else{
            td.html(row['this_is_the_final_answer_dont_use_this_name']);
        }
        

        if (!(tol=='' || tol=='0')) {
            td.append(' <span style="font-size: 0.8em;">+/-</span> '+tol);
        }
        tr.append(td);

        tbl.find('tbody').append(tr);
        ++ct;
        //btn.html('Generating...('+ct+')');
        //if (ct>=200) return false;
    })
    
    modCombTbl(btn);
    scope.find('input#combinations_input').val(ct);
    btn.html("Generate +");
    btn.attr('disabled',false)
}   

function getAns($row) {
    for(let $v in $row) {
        let $var = null;
        if ($v != '$indexes') {
            $var = quote($row[$v],$v);
            //console.log("var "+ $k +'='+ $row[$k] +';')
            try {
                eval($var);
            }
            catch {

                $var = '"'+$var.replace(/\"/g,"\\\"")+'"';
            }
            //eval("var "+ $k +'='+ quote($row[$k],$k) +';');
            eval("var "+ $v +'='+ $var +';');
            //eval('var '+ $v +'='+quote($row[$v],$v)+';');
        }
        
    }
    return eval($gVar.answer);
}
var help = chrome.runtime.getURL('help.html');
var load_gif = chrome.runtime.getURL('images/ellipse-loading-8.gif');

$(document).on('canvasquiz.init',function(e,node,target) {

    var scope = target.closest('form.question_form');
    var sel = scope.find('select.question_type');
    

    if (scope.find('select.canvasquiz-selector').length==0) {
        //attach the extension enabler select
        var selector = $('<select/>',{class:'canvasquiz-selector'});
        selector.attr('id','canvasquiz_selector');
        selector.addClass('btn-primary');
        selector.append('<option value="1" selected>Regular</option>');
        selector.append('<option value="2">Extended</option>');

        scope.find('div.equation_answers').prepend(selector);
        selector.on('change',function() {
            toggleSelector(selector);
        })
    }else{
        var selector = scope.find('select.canvasquiz-selector').first();
    }

    var ahref = $('<a/>')
    ahref.attr('href',help);
    ahref.html('Help');
    ahref.attr('target','help_window');
    ahref.insertAfter(selector);
    $('<span>&nbsp;</span>').insertAfter(selector);

    //look for formulas
    var trs = scope.find('table.formulas>tbody>tr');
    if (trs.length>0) {
        if ($(trs[0]).text().indexOf('Extended Mode On')>=0) {      
            selector.val(2);
            let tr = $(trs[0]);
            tr.addClass('btn-primary')
            tr.find('td.status').html('')
            tr.find('a').remove();
            tr.removeClass('formula_row')
            scope.find('button[canvasquiz-lable=old-gen-btn]').hide();
            scope.find('button#canvasquiz_btn_generate').show();
            scope.find('[canvasquiz-lable=csv-btn]').show();
            toggleSelector(selector);
        }
    }

    getFormulas(scope);

})

//when the update button is loaded, we have something to do
$(document).on('canvasquiz.update-question-button-loaded',function(e,node,target) {
   
    var scope = target.closest('form.question_form');
   
    var sel = scope.find('select.question_type');
  
    var btn = scope.find('button.btn.compute_combinations.combinations_option');

    //terminate if the new  button is already created
    if (btn.is("[canvasquiz-lable]")) {
        return false;
    }
    btn.attr('canvasquiz-lable','old-gen-btn');
    //var h = btn.data('events').click;
    var btn2 = btn.clone();
    
    btn2.attr('canvasquiz-lable','new-gen-btn');
    btn2.attr('id','canvasquiz_btn_generate');
    btn2.html('Generate +')
    btn2.addClass('btn-primary');
    btn2.insertAfter(btn);
    btn2.click(function() {
        let result = [];
        if (!('forumulas' in $gVar)) {
            getFormulas(scope);
        }
        // processFormulas(0,{},result);
        // $gVar.result = result;
        //console.log($gVar);
        btn2.attr('disabled',true);
        makeCombo(scope);
        btn2.attr('disabled',false)
        //btn2.html('Generate +XXX');
    })
    btn2.hide();

    //add the load csv button
    let btn3 = $('<label/>');
    let inp3 = $('<input type="file" accept="text/plain, text/csv" />');   
    inp3.uniqueId();
    inp3.attr('id',"canvasquiz-"+inp3.attr('id'));
    btn3.attr('id',inp3.attr('id')+"-label");
    btn3.attr('for',inp3.attr('id')); 
    btn3.html("Load CSV");
    btn3.attr('canvasquiz-lable','csv-btn');
    //btn3.attr('id','canvasquiz_btn_csv');
    btn3.addClass('btn');
    btn3.addClass('btn-primary');
    btn3.insertAfter(btn2);
    inp3.insertAfter(btn3);
    openCSV(btn3);
    inp3.hide();
    btn3.hide();

    if (sel.length>0) {
        //find the selection and attach an event
        sel.on('change',function() {
            if (sel.val() == 'calculated_question') {
                $(document).trigger('canvasquiz.init',[node,target])
            }
        })
   
        if (sel.val()=='calculated_question') {
            $(document).trigger('canvasquiz.init',[node,target])
        }
    }
});

$(document).on('canvasquiz.combo-ready',function(e,node,target) {
    
    modCombTbl(node);
    
})

function parseCSV(str) {
    var arr = [];
    var quote = false;  // 'true' means we're inside a quoted field

    // Iterate over each character, keep track of current row and column (of the returned array)
    for (var row = 0, col = 0, c = 0; c < str.length; c++) {
        var cc = str[c], nc = str[c+1];        // Current character, next character
        arr[row] = arr[row] || [];             // Create a new row if necessary
        arr[row][col] = arr[row][col] || '';   // Create a new column (start with empty string) if necessary

        // If the current character is a quotation mark, and we're inside a
        // quoted field, and the next character is also a quotation mark,
        // add a quotation mark to the current column and skip the next character
        if (cc == '"' && quote && nc == '"') { arr[row][col] += cc; ++c; continue; }

        // If it's just one quotation mark, begin/end quoted field
        if (cc == '"') { quote = !quote; continue; }

        // If it's a comma and we're not in a quoted field, move on to the next column
        if (cc == ',' && !quote) { ++col; continue; }

        // If it's a newline (CRLF) and we're not in a quoted field, skip the next character
        // and move on to the next row and move to column 0 of that new row
        if (cc == '\r' && nc == '\n' && !quote) { ++row; col = 0; ++c; continue; }

        // If it's a newline (LF or CR) and we're not in a quoted field,
        // move on to the next row and move to column 0 of that new row
        if (cc == '\n' && !quote) { ++row; col = 0; continue; }
        if (cc == '\r' && !quote) { ++row; col = 0; continue; }

        // Otherwise, append the current character to the current column
        arr[row][col] += cc;
    }
    return arr;
}
function processCSV(text,btn) {
    
    let scope = btn.closest('form.question_form');

    //get all the variables
    let vars = [];
    let vtr = scope.find('div.equation_content>table.variables>tbody>tr');
    
    $.each(vtr,function() {
        vars.push($(this).attr('data-name'));
    });
    vars.push("answer");

    let lines = parseCSV(text);
    let headers = lines[0];
    let found = 0;

    for(let i=0; i<headers.length-1;++i) {
        if (headers.indexOf(vars[i])>=0) {
            ++found;
        }
    }
    ++found;
    if (found!=headers.length) {
        alert("The header of your CSV file does not match the variables in the exact order as follow:\n"+vars.join(","));
        return false;
    
    }

    let result = [];
    
    for(let i=1;i<lines.length;++i) {
        let Line = {}
        let j=0;
        for(j=0;j<lines[i].length-1;++j) {
            Line[headers[j]]=lines[i][j];
        }
        Line['this_is_the_final_answer_dont_use_this_name']=lines[i][j];
        result.push(Line);
    }

    //let lines = $.csv.toArray(allTextLines.join("\n"));
    makeCombo(scope,result);

    return result;
    
}
function openCSV(btn) {
    let inp_id = btn.attr('for')

    document.querySelector("#"+inp_id).addEventListener('change', function() {
        //console.log(this.files)

        // files that user has chosen
        var all_files = this.files;
        if (all_files.length == 0) {
            alert('Error : No file selected');
            return;
        }

        // first file selected by user
        var file = all_files[0];

        // files types allowed
        var allowed_types = ['text/plain', 'text/csv','application/json'];
        if (allowed_types.indexOf(file.type) == -1) {
            alert('Error : Incorrect file type');
            return;
        }

        // Max 2 MB allowed
        var max_size_allowed = 2 * 1024 * 1024
        if (file.size > max_size_allowed) {
            alert('Error : Exceeded size 2MB');
            return;
        }

        // file validation is successfull
        // we will now read the file

        var reader = new FileReader();

        // file reading started
        reader.addEventListener('loadstart', function() {
            //document.querySelector("#file-input-label").style.display = 'none'; 
            $("#"+inp_id).val("");
            console.log('loadstart')
        });

        // file reading finished successfully
        reader.addEventListener('load', function(e) {
            var text = e.target.result;
            processCSV(text,btn);
            //window.setTimeout(function() { load(text) }, 100);
            //load(text);
            // $('table#main_table').hide();
            // $('div#loading').show();
            //contents of the file
            //$(document).trigger('file-loaded',[text]);
            // document.querySelector("#contents").innerHTML = text;
            // document.querySelector("#contents").style.display = 'block';

            // document.querySelector("#file-input-label").style.display = 'block'; 
        });

        // file reading failed
        reader.addEventListener('error', function() {
            alert('Error : Failed to read file');
        });

        // file read progress 
        reader.addEventListener('progress', function(e) {
            // if(e.lengthComputable == true) {
            //  document.querySelector("#file-progress-percent").innerHTML = Math.floor((e.loaded/e.total)*100);
            //  document.querySelector("#file-progress-percent").style.display = 'block';
            // }
        });

        // read as text file
        reader.readAsText(file);
    });
}
function modCombTbl(obj) {


    let scope = obj.closest('form.question_form');
    let tbl = scope.find('table.combinations');
    tbl.find('td').prop('contentEditable','true');
    //scope.find('[canvasquiz-lable=csv-btn]').show();
}
function range(start,end,step) {

    if (typeof(step)=='undefined')
        step = 1;

    if (typeof(end)=='undefined') {
        end = start;
        start = 1;
    }

    if (start > end && step >0) {
        return []; 
    }

    if (start<end && step <0) {
        return [];
    }

    if (step == 0) {
        return []
    }

    var arr = [];
    var i = 0;
    var n = start;
    while (n<=end) {
        arr[i] = n;
        n= n+step;
        ++i;
    }
    
    return arr;
}

function Eval(func) {
    eval(func);
}

function xif(a,b,c) {
    return a?b:c;
}

function toggleSelector(sel) {
    //<tr class="formula_row"><td class="formula" aria-labelledby="headings.formula" title="Drag to reorder">c=range(5,12)</td><td class="status" aria-labelledby="headings.result" data-res="= -7">= -7</td><td><a href="#" class="delete_formula_row_link no-hover"><img src="/images/delete_circle.png" alt="Delete Formula"></a></td></tr>
    
    var scope = sel.closest('form.question_form');
    var trs = scope.find('table.formulas>tbody>tr')
    if (trs.length>0) {
        if ($(trs[0]).text().indexOf('Extended Mode On')==0) {
            $(trs[0].remove())
        }
    }
    if (sel.val()==2) {
        //we keep a special formula to remember if we are using extended version or not
        let tr = $('<tr/>');
        tr.addClass('btn-primary')
        tr.append('<td class="formula">Extended Mode On</td>');
        tr.append('<td></td>');
        tr.append('<td/>');
        trs.parent().prepend(tr);
        scope.find('button#canvasquiz_btn_generate').show();
        scope.find('[canvasquiz-lable=csv-btn]').show();
        scope.find('button[canvasquiz-lable=old-gen-btn]').hide();

        //hide stuff not used
        scope.find('table.variables tr').each(function() {
            let cells = $(this).find('th,td');
            
            $(cells[1]).css('visibility','hidden');
            $(cells[2]).css('visibility','hidden');
            $(cells[4]).css('visibility','hidden');
        });
        scope.find('input#combinations_input').attr('disabled',true)
        scope.find('select.round').empty().each(function() {
            let sel = $(this);
            for(let i=0;i<11;++i){
                sel.append('<option>'+i+'</option>');
            }
        })

    }else{
        scope.find('button[canvasquiz-lable=old-gen-btn]').show();
        scope.find('button#canvasquiz_btn_generate').hide();
        scope.find('[canvasquiz-lable=csv-btn]').hide();
        //hide stuff not used
        scope.find('table.variables tr').each(function() {
            let cells = $(this).find('th,td');
            
            $(cells[1]).css('visibility','');
            $(cells[2]).css('visibility','');
            $(cells[4]).css('visibility','');
        });
        scope.find('input#combinations_input').removeAttr('disabled')
        scope.find('select.round').empty().each(function() {
            let sel = $(this);
            for(let i=0;i<5;++i){
                sel.append('<option>'+i+'</option>');
            }
        })
    }
    
    

}

function getFormulas(scope) {

    var formulas = [];
    //var scope = $('table.formulas>tbody>tr').closest('form.question_form');
    var neqs = [];
    var links = [];
    var filters = [];
    var types = {};
    var mcs = [];

    scope.find('table.formulas>tbody>tr').each(function() {
        var tr = $(this);
        var f = tr.find('td.formula').text();

        //skip first row
        if (f.indexOf('Extended Mode On')==0) {
            return true;
        }

        f = f.replace(/ /,"");
        var obj = {name:"",rule:"",error:"",value:null,type:'undefined'}
        
        var eq = f.indexOf('=');
        var openb = f.indexOf('(');
        
        if ((eq>0 && openb>0 && openb<eq)|| f.indexOf('eval:')>=0) {
            //the equation is part of a function, don't split
            obj.name = '';
            obj.rule = f;
        }else{
            obj.name = f.substring(0,eq);
            obj.rule = f.substring(eq+1);
        }
        obj.rule = obj.rule.replace(/if\(/,'xif(');
//console.log(obj);
    
        if (obj.rule.indexOf('link(')>=0) {
           
            let f2=obj.rule.replace('link(','');
            f2=f2.replace(')','');
            links.push(f2.split(','));
            obj.status='Links';

        }else if (obj.rule.indexOf('filter(')>=0) {
            let f2=obj.rule.replace('filter(','');
            f2=f2.substring(0,f2.length-1);
            $.merge(filters,f2.split(','));
            obj.status = 'Filter'

        }else if (obj.rule.indexOf('neq(')>=0) {
            
            let f2=obj.rule.replace('neq(','');
            f2=f2.replace(')','');
            neqs.push(f2.split(','));
            obj.status='Not Equals Filters';
            
        }else if (obj.rule.indexOf('mc(')>=0) {
            let f2=obj.rule.replace('mc(','');
            f2=f2.replace(')','');
            mcs=f2.split(',');
            obj.status = 'MC Questions'
        }else if (obj.rule.indexOf('eval:')>=0) {
            eval(obj.rule.split(':')[1]);
            obj.type='eval';
            obj.status='custom script';
        }else if(f.indexOf('=')<0) {
            $gVar.answer = f;

        }else{
            
            try {
                let type = 'undefined';
                if (obj.rule.indexOf('range(')>=0) {
                    obj.value = eval(obj.rule);
                    if(obj.value.length==0) {
                        obj.status = 'Range Error';
                    }else{
                        let str = obj.value.join(', ');
                        if (str.length>20) {
                            //str = str.substring(0,20)+'...';
                        }
                        obj.status = str;
                    }
                    obj.type = typeof(obj.value[0]);
            
                }else {
                    obj.type = getType(obj.rule);
                    if (obj.type == 'function') {
                        obj.value = obj.rule;
                        obj.status = 'Expression'
                    }else{
                        obj.value = eval(obj.rule);
                        obj.status = JSON.stringify(obj.value);
                        if (obj.status.indexOf('[')==0){
                            obj.status = obj.status.substring(1,obj.status.length-1);
                        }
                    }
                    if (obj.rule.indexOf('Math.')==0) {
                        //obj.status = 'Math func';
                    }

                    //obj.value = obj.rule;
                }   
            }
            catch(err) {
                
                obj.error = err.message;
                obj.status = err.message;
                //obj.status = err.message.substring(0,20)+'...';
            }
            formulas.push(obj)
            types[obj.name] = obj.type;
        }
        
        tr.find('td.status').html(obj.status);
    })

    $gVar.formulas = formulas;
    $gVar.neqs = neqs;
    $gVar.filters = filters;
    $gVar.types = types;
    
    processlinks(links);

    if (mcs.length>0) {
        makeMC(mcs);
    }

    //console.log($gVar)
}

function getType(str) {
    try {
        let v = eval(str);
        if (Array.isArray(v)) {
            if (Array.isArray(v[0])) {
                return getType(v[0])
            }else{
                type = typeof(v[0]);
            }   
        }else{
            type = typeof(v);
        }
    }
    catch {
        type = 'function';
    }
    if (type=='object') {
        type = 'function';
    }
    return type;
}

function indexByKey(arr,key,value) {
    for(let i=0; i<arr.length;++i) {
        if (arr[i][key]==value) {
            return i;
        }
    }
    return -1;
}

function makeMC(mcs) {
    //let lastRow = $gVar.formulas.pop();
    let $e =[];
    $.each(mcs,function(idx,val) {
        
        let obj = {name:"",rule:"",error:"",value:null,type:'undefined'};
        obj.name=val+'$';
        let i = indexByKey($gVar.formulas,'name',val);
        //console.log(idx,val,i);
        obj.rule=$gVar.formulas[i].rule;
        obj.value=obj.rule;
        $gVar.formulas.push(obj);
        $e.push(obj.name);
    });

    let $c = [];
    let $d = [];
    for(let i=0;i<mcs.length;++i) {
        let arr = [];
        for(let j=1;j<mcs.length;++j) {
            arr.push(j);
        }
        arr.splice(i,0,0);
        $c.push('['+arr.join(',')+']');
        $d.push(i);
    }
    var obj = {name:"",rule:"",error:"",value:null,type:'undefined'};
    obj.name='c$$';
    obj.rule='['+$c+']';
    obj.value = eval(obj.rule);
    obj.links = ["d$$","e$$"];
    $gVar.formulas.push(obj);

    var obj = {name:"",rule:"",error:"",value:null,type:'undefined'};
    obj.name = 'd$$';
    obj.rule = '['+$d+']';
    obj.value = eval(obj.rule);
    obj.links = ["c$$","e$$"];
    $gVar.formulas.push(obj);

    var obj = {name:"",rule:"",error:"",value:null,type:'undefined'};
    obj.name = 'e$$';
    obj.rule = '['+$e+']';
    obj.value = obj.rule;
    obj.links = ["d$$","c$$"];
    $gVar.formulas.push(obj);


    $.each(mcs,function(idx,val) {
        
        let i = indexByKey($gVar.formulas,'name',val);
        let obj = $gVar.formulas[i];

        $gVar.formulas.splice(i,1);
        
        obj.rule = 'e$$[c$$['+idx+']]';
        obj.value=obj.rule;
        $gVar.formulas.push(obj);
    });

    $gVar.answer = 'd$$+1';
}

function smartType(v) {
    
//     if(preg_match('/^[a-zA-Z_$][0-9a-zA-Z_$]*$/', $jsVar, $matches)){
//      var_dump($matches);
// }

    if (!v.match(/^[a-zA-Z_$][0-9a-zA-Z_$]*$/)) {
        return 'functions';
    }

    return typeof(v);

}

function unique(list) {
  var result = [];
  $.each(list, function(i, e) {
    if ($.inArray(e, result) == -1) result.push(e);
  });
  return result;
}

function processlinks(lks) {
    
    //getting unique lists
    var lists = [];
    $.each(lks,function(i1,lk) {
        
        let merged = [];
        $.each(lists,function(i2,lt) {
            if($(lk).filter(lt).length>0) {
                $.merge(lt,lk);
                merged.push(i2);
            }
        });

        if (merged.length==0) {
            
            lists.push(lk);

        }else{
            
            for(let i=1;i<merged.length;++i) {
                $.merge(lists[merged[0]],lists[merged[i]]);
            }
            for(let i=merged.length-1;i>0;--i) {
                lists.splice(merged[i],1);
            }
        }
        
    });
    
    $.each(lists,function(i,list) {
        lists[i]=unique(list);
    })

    for(let i=0; i<$gVar.formulas.length;++i) {
        
        $gVar.formulas[i].links = null;
        let name = $gVar.formulas[i].name;
        $.each(lists,function() {
            let idx= this.indexOf(name);
            if (idx>=0) {
                let a = $.merge([],this); 
                a.splice(idx,1);
                $gVar.formulas[i].links = a;
                return false;
            }
        })
    }

}

$(document).on('canvasquiz.formula-removed canvasquiz.formula-added',function(e,node,target) {
    let scope = target.closest('form.question_form');

    var sel = scope.find('select.question_type');
    
    //if regular, do nothing
    if (sel.val()==1) {
        return;
    }
   
    getFormulas(scope);

})

function quote(str,vname) {
    
    let type = 'undefined'
    if (vname in $gVar.types) {
        type = $gVar.types[vname];
    }
    //console.log('quote',str)
    if (Array.isArray(str)) {
        return "["+str+"]";
    }

    if (type != 'string') 
        return str;

    if (typeof(str)=='string')
        return '"'+str.replace(/\"/g,"\\\"")+'"';

    return str;
    
}

function processFormulas($i,$row,$result) {
    
    //base case: add the result
    if ($i==($gVar.formulas.length)) {

        //let $keys = Object.keys($row);
        let $keys = [];
        $.each($gVar.formulas,function() {
            $keys.push(this.name);
        });

        for(let $k=0;$k<$keys.length;++$k) {
            let $v =$keys[$k];
            
            if ($v != '$indexes') {
                //console.log('var '+ $v +'='+ quote($row[$v],$v) +";");
                //$var = quote($row[$v],$v);
                let $var = null;
                $var = $row[$v];

                if (Array.isArray($var)) {
                    for(let $i=0;$i<$var.length;++$i) {
                        if (typeof($var[$i])=='string') {
                            try {
                                eval($var[$i]);
                            }
                            catch {
                                $var[$i] = '\"'+$var[$i]+'\"';
                            }   
                        }
                    }
                    $var = "["+$var+"]";
                }
                        
                try {
                    eval($var);
                }
                catch (err) {
                    //console.log('err:'+$var,err)
                    $var = '"'+$var.replace(/\"/g,"\\\"")+'"';
                }
                //eval("var "+ $k +'='+ quote($row[$k],$k) +';');
                //console.log("var "+ $v +'='+ $var +';');
                eval("var "+ $v +'='+ $var +';');
                //eval('var '+ $v +'='+ quote($row[$v],$v) +";");
            }  
        }
        
        let $filters = $gVar.filters;
        for(let $j=0;$j<$filters.length;++$j) {
            //console.log($filters[$j],eval($filters[$j]));
            if (!eval($filters[$j])) {
                //console.log('skip:',$row);
                return;
            }
        }
        
        // if ($result.length % 10 == 0) {
        //     //console.log($('#canvasquiz_btn_generate').html())
        //     $('div#remove_me').remove();
        //     $('#canvasquiz_btn_generate').html('Generating...('+$result.length+')')
        //     $('<div/>',{id:'remove_me'}).insertAfter($('#canvasquiz_btn_generate'));

        // }
        //console.log($result.length,$row);
        $result.push($row);
        return;
    }

    var $myVar= $gVar.formulas[$i];
    
    if (Array.isArray($myVar.value)) {

        let $idx = -1;
        if ($myVar.links) {
            if ($row.$indexes) {
                let $keys = $(Object.keys($row.$indexes))
                let $indexes = $keys.filter($myVar.links);

                if ($indexes.length>=0)  {
                    $idx = $row.$indexes[$indexes[0]];
                }
            }
        }

        if ($idx>=0) {

            $row[$myVar.name] = $myVar.value[$idx];
            $row.$indexes[$myVar.name] = $idx;
            processFormulas($i+1,$row,$result);
            
        }else{
            $.each($myVar.value,function($idx2,$value) {
                var $r = {};

                //console.log('row1',row)
                $.each($row,function($k,$v){
                    $r[$k]=$v;
                })
                if ('$indexes' in $row) {

                    var $idxs = {};
                    $.each($row.$indexes,function($k2,$v2) {
                        $idxs[$k2] = $v2;
                    });
                    $r.$indexes = $idxs;
                }else{
                    $r.$indexes = {};
                
                }
                
                //console.log($myVar);
                $r[$myVar.name] = $value;
                $r.$indexes[$myVar.name] = $idx2;
                
                processFormulas($i+1,$r,$result);
            })
        }
        
        
    }else{
        
        let $keys = [];
        $.each($gVar.formulas,function() {
            $keys.push(this.name);
        });

        for(let $k=0;$k<$keys.length;++$k) {
            let $v =$keys[$k];
            
            if (!($v in $row)) {
                break;
            }
            //console.log('var '+ $v +'='+ quote($row[$v],$v) +";");
            //$var = quote($row[$v],$v);
            let $var = null;
            $var = $row[$v];

            //console.log($row,$v);
            if (Array.isArray($var)) {
                for(let $i=0;$i<$var.length;++$i) {
                    if (typeof($var[$i])=='string') {
                        try {
                            eval($var[$i]);
                        }
                        catch {
                            $var[$i] = '\"'+$var[$i]+'\"';
                        }   
                    }
                }
                $var = "["+$var+"]";
            }
            
            try {
                eval($var);
            }
            catch (err) {
        
                $var = '"'+$var.replace(/\"/g,"\\\"")+'"';
            }
            //eval("var "+ $k +'='+ quote($row[$k],$k) +';');
            eval("var "+ $v +'='+ $var +';');
            //eval('var '+ $v +'='+ quote($row[$v],$v) +";");
         
        }

        //console.log($myVar.rule);
        let $var = $myVar.value
        //console.log("var "+ $k +'='+ $row[$k] +';')
        try {
            eval($var);
        }
        catch {

            $var = '"'+$var.replace(/\"/g,"\\\"")+'"';
        }

        $row[$myVar.name]=eval($var);

        processFormulas($i+1,$row,$result);  
    }
    
}

$(document).on('xhr', function(e) {
    //console.log(e.detail)
})

$(document).ready(function() {
    return false;
    var script_inject = chrome.runtime.getURL('/script_inject.js');
    $.get(script_inject, function(data) {
        $('head').append('<script>'+data+'</script>');
    });
})