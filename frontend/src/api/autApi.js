const API_URL = "http://localhost:3000";

export async function login(nom,password){

  const response = await fetch(`${API_URL}/auth/login`,{

    method:"POST",

    headers:{
      "Content-Type":"application/json"
    },

    body:JSON.stringify({
      nom,
      password
    })

  });

  if(!response.ok){

    throw new Error("login error");

  }

  return response.json();

}