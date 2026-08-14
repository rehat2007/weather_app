const findObj = ( obj, id) =>{
  for(const elements of obj){
    if(id === elements.id){
      console.log(elements);
    }
  }
}

const users = [
{name : 'Rehat' ,id : 1},
{name : 'Rakib' ,id : 2},
{name : 'jahid' ,id : 3}
]

const result = findObj(users , 2)
console.log(result)
