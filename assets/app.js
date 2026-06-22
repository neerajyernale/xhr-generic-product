const cl = console.log;
const titleControl = document.getElementById('title');
const descriptionControl = document.getElementById('description');
const priceControl = document.getElementById('price');
const imageControl = document.getElementById('image');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('UpdateBtn');
const form = document.getElementById('productForm');
const productContainer = document.getElementById('productContainer');
const spinner = document.getElementById('spinner');


let ptoductArr = [];
let Base_url = 'https://fakestoreapi.com';  
 let product_url = `${Base_url}/products`

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}


function makeApiCall(methodNAme,api_url,body=null,successCb,errorCb){
    spinner.classList.remove('d-none');
 body = body ? JSON.stringify(body):null

let xhr = new XMLHttpRequest();
xhr.open(methodNAme,api_url);
xhr.send(body);
xhr.onload = function (){
    if(xhr.status>=200 && xhr.status<=299){
        let res = JSON.parse(xhr.response);
        if(methodNAme === 'GET'){
            successCb(res);
        }else if(methodNAme === 'POST'){
            let obj = {...JSON.parse(body),id:res.id};
            successCb(obj);
        }else if(methodNAme === 'PATCH' || methodNAme === 'PUT'){
            successCb(JSON.parse(body));
        }else{
            successCb();
        }      
    } else{
            errorCb(xhr);
        }
    spinner.classList.add('d-none');

}
xhr.onerror = function (){
    cl("something went wrong");
}
}


function createCard(arr){
    let result = '';
    arr.forEach(ele=>{
        result+=`
        <div class="col-md-4 mt-3" id="${ele.id}"">
        <div class="card h-100 mt-3">
        <div class="card-header">
        <img src="${ele.image}">
        
        </div>
        <div class="card-body">
        <h1>${ele.title}</h1>
        <div class="m-0">
        <p>${ele.description}</p>
        </div>
        <div class="m-0">
        <h1><span class="badge badge-info">$${ele.price}</span></h1>
        </div>       
        </div>
        <div class='card-footer d-flex justify-content-between'>
        <button class=' btn btn-outline-primary btn-sm' onClick="onEdit(this)">Edit</button>
        <button class=' btn btn-outline-danger btn-sm' onClick="onRemove(this)">Remove</button>
        
        </div>
        </div>                
        </div>`
    })
    productContainer.innerHTML=result;
}
makeApiCall('GET',product_url,null,createCard,snackbar);


function onCreateCard(eve){
    eve.preventDefault();
    let newObj = {
        title:titleControl.value,
        description:descriptionControl.value,
        price:priceControl.value,
        image:imageControl.value
    }
    makeApiCall('POST',product_url,newObj,createOnUi,snackbar)
}

function createOnUi(res){
    let div = document.createElement('div');
    div.id = res.id;
    div.className = 'col-md-4';
    div.innerHTML=`<div class="card h-100 mt-3">
        <div class="card-header">
        <img src="${res.image}">
        
        </div>
        <div class="card-body">
        <h1>${res.title}</h1>
        <div class="m-0">
        <p>${res.description}</p>
        </div>
        <div class="m-0">
        <h2><span class="badge badge-info">$${res.price}</span></h2>
        </div>       
        </div>
        <div class='card-footer d-flex justify-content-between'>
        <button class=' btn btn-outline-primary btn-sm' onClick="onEdit(this)">Edit</button>
        <button class=' btn btn-outline-danger btn-sm' onClick="onRemove(this)">Remove</button>
        
        </div>`
        productContainer.prepend(div);
        form.reset();
        snackbar("Product Added Successfully", "success");

}
form.addEventListener('submit',onCreateCard);

function onRemove(ele) {
    let removeId = ele.closest('.col-md-4').id;
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to undo this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
       if (result.isConfirmed) {
            localStorage.setItem('removeId', removeId);
            let removeUrl = `${Base_url}/products/${removeId}`;
            makeApiCall('DELETE', removeUrl, null, removeFromUi, snackbar);
        }
    });
}

function removeFromUi(){
    let remove_id = localStorage.getItem('removeId');
    document.getElementById(remove_id).remove();  
    Swal.fire({
        title: 'Deleted!',
        text: 'Product has been deleted successfully.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
    });
}

function onEdit(ele){
    let editId = ele.closest('.col-md-4').id;
    localStorage.setItem('editId',editId);
    let editUrl = `${Base_url}/products/${editId}`;
    makeApiCall('GET',editUrl,null,editOnUi,snackbar);

}

function editOnUi(editObj){
    titleControl.value = editObj.title;
    descriptionControl.value= editObj.description;
    priceControl.value= editObj.price;
    imageControl.value = editObj.image;
    addBtn.classList.add('d-none');
    updateBtn.classList.remove('d-none');
    form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    
    
}

function onUpdate() {
    let updateId = localStorage.getItem('editId');
    let updateObj = {
        title: titleControl.value,
        description: descriptionControl.value,
        price: priceControl.value,
        image: imageControl.value,
        id: updateId
    };
    let updateUrl = `${Base_url}/products/${updateId}`;
    makeApiCall('PATCH', updateUrl, updateObj, updateOnUi, snackbar);
}

function updateOnUi(updateObj) {
    let card = document.getElementById(updateObj.id);
    card.querySelector('.card-header img').src = updateObj.image;
    card.querySelector('.card-body h1').innerHTML = updateObj.title;
    card.querySelector('.card-body p').innerHTML = updateObj.description;
    card.querySelector('.card-body span').innerHTML = `$${updateObj.price}`;
    addBtn.classList.remove('d-none');
    updateBtn.classList.add('d-none');
    form.reset();
    localStorage.removeItem('editId');
    snackbar("Product Updated Successfully", "success");
    card.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
}
updateBtn.addEventListener('click',onUpdate);