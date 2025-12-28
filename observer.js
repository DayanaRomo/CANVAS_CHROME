var observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
        //if (mutation.removedNodes.length>0 || mutation.target.type == 'textarea')
        
        //console.log(mutation);
        //progress bar is removed. Something is loaded

        if (mutation.removedNodes && mutation.removedNodes.length>0) {
        	var n = $(mutation.removedNodes[0]);
        	var t = $(mutation.target);

            //console.log('remove:',n,t);
            if (n.is('tr.formula_row.last_row')){
                $(document).trigger('canvasquiz.formula-removed',[n,t]);
            }
        	//don't trigger page loaded if  this is a modal popup
            //console.log(n,t);
        	// if (n.hasClass('progress') && !t.hasClass('modal-open')) {
        	// 	//$(document).trigger('canvasquiz.pageLoaded');
         //        //console.log('pageLoaded')
        	// } else 
            if (n.hasClass('progress') && t.hasClass('modal-open')) {
        		$(document).trigger('canvasquiz.modalLoaded',[n,t]);
            }else if (n.is('div.progress.progress-striped.active.skylo')) {
                
                $(document).trigger('canvasquiz.pageLoaded',[n,t]);
        	} else {
        		// console.log('removed')
        		// console.log(mutation)
        	}
        } else if (mutation.type == 'attributes' && mutation.target.id == 'email-list-launch-mail' && isPage('roster')) {
        	//check if the emails modal is ready from roster page
        	
        } else if (mutation.type == 'attributes' && $(mutation.target).hasClass('modal-body')) {
        	$(document).trigger('canvasquiz.modal-body',[n,t]);
           
    
            
        }else if (mutation.addedNodes && mutation.addedNodes.length>0) {
        	
        	var n = $(mutation.addedNodes[0]);
        	var t = $(mutation.target);
        	//console.log('add:',n,t);
            if (t.is('button.btn.btn-small.submit_button.btn-primary')) {
                //console.log(n,t)
                $(document).trigger('canvasquiz.update-question-button-loaded',[n,t]);
            }else if (n.is('tr.formula_row.last_row')){
                $(document).trigger('canvasquiz.formula-added',[n,t]);
            }else if (n.is('tr') && t.parent().is('table.combinations')) {
                $(document).trigger('canvasquiz.combo-added',[n,t]);
            }else if (n[0].nodeValue=='Generate' && t.is('button.btn.compute_combinations.combinations_option')) {
                
                $(document).trigger('canvasquiz.combo-ready',[n,t]);
            }
        	
        }
    });
});

var config = {
    attributes: true,
    childList: true,
    characterData: true,
    subtree: true
};

observer.observe(document.body, config);