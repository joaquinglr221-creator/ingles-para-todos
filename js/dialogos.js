// Mini diálogos (los genera scripts/dialogos_datos.py; no editar a mano).
const DIALOGOS = [
 {
  "id": "cafeteria",
  "titulo": "En la cafetería",
  "icono": "☕",
  "nivel": "A1",
  "con": "Barista",
  "avatar": "🧑‍🍳",
  "escena": "Estás en una cafetería y quieres pedir un café.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Hi! What can I get for you?",
    "es": "¡Hola! ¿Qué te sirvo?"
   },
   {
    "quien": "tu",
    "en": "Can I have a coffee, please?",
    "malas": [
     {
      "en": "I have coffee yesterday.",
      "nota": "Eso dice «yo tengo café ayer». Para pedir algo usa «Can I have…, please?»."
     },
     {
      "en": "Where is the coffee?",
      "nota": "Así preguntas dónde está el café, no lo pides."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Sure. Small, medium or large?",
    "es": "Claro. ¿Chico, mediano o grande?"
   },
   {
    "quien": "tu",
    "en": "Medium, please.",
    "malas": [
     {
      "en": "Yes, please.",
      "nota": "Te preguntó qué tamaño quieres: contesta con un tamaño."
     },
     {
      "en": "I'm medium.",
      "nota": "«I'm medium» significa «yo soy mediano»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Anything else?",
    "es": "¿Algo más?"
   },
   {
    "quien": "tu",
    "en": "No, thank you. How much is it?",
    "malas": [
     {
      "en": "No, thank you. How many is it?",
      "nota": "Para preguntar un precio se usa «How much», no «How many»."
     },
     {
      "en": "Yes, it is.",
      "nota": "Te preguntó si quieres algo más; «Yes, it is» no contesta eso."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "That's four dollars and fifty cents.",
    "es": "Son cuatro dólares con cincuenta centavos."
   },
   {
    "quien": "tu",
    "en": "Here you are.",
    "malas": [
     {
      "en": "Here are you.",
      "nota": "El orden correcto es «Here you are» (aquí tiene)."
     },
     {
      "en": "You're welcome.",
      "nota": "«You're welcome» es «de nada»; se dice cuando alguien te da las gracias."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Thank you! Have a nice day.",
    "es": "¡Gracias! Que tengas un buen día."
   },
   {
    "quien": "tu",
    "en": "Thanks, you too!",
    "malas": [
     {
      "en": "Thanks, me too!",
      "nota": "Para devolver un buen deseo se dice «You too» (igualmente)."
     },
     {
      "en": "Goodbye, see you yesterday.",
      "nota": "«Yesterday» es ayer. Di «You too» o «See you»."
     }
    ]
   }
  ]
 },
 {
  "id": "conocer",
  "titulo": "Conocer a alguien",
  "icono": "👋",
  "nivel": "A1",
  "con": "Emma",
  "avatar": "👩",
  "escena": "En una fiesta, una chica se acerca a saludarte.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Hi! I'm Emma. What's your name?",
    "es": "¡Hola! Soy Emma. ¿Cómo te llamas?"
   },
   {
    "quien": "tu",
    "en": "Hi, Emma! My name is Alex.",
    "malas": [
     {
      "en": "Hi, Emma! My name are Alex.",
      "nota": "Con «name» se usa «is»: My name is…"
     },
     {
      "en": "Hi, Emma! I have Alex.",
      "nota": "«I have» es «yo tengo». Di «My name is…» o «I'm…»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Nice to meet you, Alex. Where are you from?",
    "es": "Mucho gusto, Alex. ¿De dónde eres?"
   },
   {
    "quien": "tu",
    "en": "Nice to meet you too. I'm from Mexico.",
    "malas": [
     {
      "en": "Nice to meet you too. I'm from in Mexico.",
      "nota": "Sobra «in»: I'm from Mexico."
     },
     {
      "en": "Nice to meet you too. I'm Mexico.",
      "nota": "Así dices «yo soy México». Usa «I'm from Mexico»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Cool! What do you do?",
    "es": "¡Qué padre! ¿A qué te dedicas?"
   },
   {
    "quien": "tu",
    "en": "I'm a student. And you?",
    "malas": [
     {
      "en": "I'm student. And you?",
      "nota": "Con las profesiones se pone «a»: I'm a student."
     },
     {
      "en": "I do my homework.",
      "nota": "«What do you do?» pregunta a qué te dedicas, no qué estás haciendo."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "I'm a nurse. Do you live near here?",
    "es": "Soy enfermera. ¿Vives cerca de aquí?"
   },
   {
    "quien": "tu",
    "en": "Yes, I live near here.",
    "malas": [
     {
      "en": "Yes, I lives near here.",
      "nota": "Con «I» el verbo no lleva -s: I live."
     },
     {
      "en": "Yes, I live in near here.",
      "nota": "Sobra «in»: I live near here."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Great! See you around, Alex.",
    "es": "¡Qué bien! Nos vemos, Alex."
   },
   {
    "quien": "tu",
    "en": "See you! Have a good day.",
    "malas": [
     {
      "en": "See you after!",
      "nota": "Se dice «See you later»."
     },
     {
      "en": "Good night! It's morning.",
      "nota": "«Good night» es para despedirse en la noche o al ir a dormir."
     }
    ]
   }
  ]
 },
 {
  "id": "direcciones",
  "titulo": "Pedir indicaciones",
  "icono": "🗺️",
  "nivel": "A1",
  "con": "Un señor",
  "avatar": "👨",
  "escena": "Estás perdido en una ciudad y un señor te ofrece ayuda.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Are you lost? Can I help you?",
    "es": "¿Estás perdido? ¿Te ayudo?"
   },
   {
    "quien": "tu",
    "en": "Yes, please. Where is the train station?",
    "malas": [
     {
      "en": "Yes, please. Where the train station is?",
      "nota": "En las preguntas el verbo va antes: Where is the train station?"
     },
     {
      "en": "Yes, please. When is the train station?",
      "nota": "«When» es cuándo; para lugares se usa «Where»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Go straight and turn left at the bank.",
    "es": "Sigue derecho y da vuelta a la izquierda en el banco."
   },
   {
    "quien": "tu",
    "en": "Turn left at the bank. Is it far?",
    "malas": [
     {
      "en": "Turn right at the bank. Is it far?",
      "nota": "Te dijo a la izquierda (left), no a la derecha (right)."
     },
     {
      "en": "Turn left at the bank. Is it fast?",
      "nota": "«Fast» es rápido; para la distancia se pregunta «Is it far?»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "No, it's about five minutes on foot.",
    "es": "No, está como a cinco minutos a pie."
   },
   {
    "quien": "tu",
    "en": "Great. Thank you so much!",
    "malas": [
     {
      "en": "Great. Thank you so many!",
      "nota": "Se dice «Thank you so much»."
     },
     {
      "en": "Five minutes ago?",
      "nota": "«Ago» es «hace» (pasado). Él te habla de la distancia."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "You're welcome. It's next to the post office.",
    "es": "De nada. Está al lado de la oficina de correos."
   },
   {
    "quien": "tu",
    "en": "Next to the post office. Got it. Bye!",
    "malas": [
     {
      "en": "Behind of the post office?",
      "nota": "Te dijo «next to» (al lado de). Y «behind» no lleva «of»."
     },
     {
      "en": "You're welcome too.",
      "nota": "«You're welcome» ya lo dijo él; tú solo despídete."
     }
    ]
   }
  ]
 },
 {
  "id": "telefono",
  "titulo": "Hacer una cita por teléfono",
  "icono": "📞",
  "nivel": "A2",
  "con": "Recepcionista",
  "avatar": "👩‍💼",
  "escena": "Llamas al dentista para hacer una cita.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Good afternoon, Smile Dental Clinic. How can I help you?",
    "es": "Buenas tardes, Clínica Dental Smile. ¿En qué le puedo ayudar?"
   },
   {
    "quien": "tu",
    "en": "Hi, I'd like to make an appointment, please.",
    "malas": [
     {
      "en": "Hi, I'd like to do an appointment, please.",
      "nota": "Se dice «make an appointment»."
     },
     {
      "en": "Hi, who is this?",
      "nota": "Ya te dijo a dónde llamaste; di para qué llamas."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Of course. What day is good for you?",
    "es": "Claro. ¿Qué día le queda bien?"
   },
   {
    "quien": "tu",
    "en": "Is Thursday morning possible?",
    "malas": [
     {
      "en": "Is Thursday morning possibly?",
      "nota": "«Possibly» es un adverbio (posiblemente); aquí va «possible»."
     },
     {
      "en": "Thursday is good for me yesterday.",
      "nota": "«Yesterday» (ayer) no tiene sentido para una cita futura."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "We have an opening at ten thirty on Thursday.",
    "es": "Tenemos un espacio a las diez y media el jueves."
   },
   {
    "quien": "tu",
    "en": "Ten thirty is perfect.",
    "malas": [
     {
      "en": "Ten thirteen is perfect.",
      "nota": "Dijo «ten thirty» (10:30), no «ten thirteen» (10:13)."
     },
     {
      "en": "Ten thirty is perfect for I.",
      "nota": "Después de «for» se usa «me»: for me."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Can I have your name, please?",
    "es": "¿Me da su nombre, por favor?"
   },
   {
    "quien": "tu",
    "en": "Yes, it's Daniel Ruiz.",
    "malas": [
     {
      "en": "Yes, I call Daniel Ruiz.",
      "nota": "«I call» es «yo llamo». Di «My name is…» o «It's…»."
     },
     {
      "en": "Yes, you can.",
      "nota": "Es una petición: dale tu nombre."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Thank you, Daniel. See you on Thursday at ten thirty.",
    "es": "Gracias, Daniel. Lo esperamos el jueves a las diez y media."
   },
   {
    "quien": "tu",
    "en": "Great, thanks. Bye!",
    "malas": [
     {
      "en": "Great, thanks. See you on Tuesday!",
      "nota": "La cita es el jueves (Thursday), no el martes (Tuesday)."
     },
     {
      "en": "Bye! Thanks for calling.",
      "nota": "Eso lo dice quien recibe la llamada, no quien llama."
     }
    ]
   }
  ]
 },
 {
  "id": "ropa",
  "titulo": "Comprar ropa",
  "icono": "👕",
  "nivel": "A2",
  "con": "Vendedora",
  "avatar": "👩‍🦰",
  "escena": "Entras a una tienda de ropa a buscar una chamarra.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Hello! Are you looking for anything special?",
    "es": "¡Hola! ¿Busca algo en especial?"
   },
   {
    "quien": "tu",
    "en": "Yes, I'm looking for a jacket.",
    "malas": [
     {
      "en": "Yes, I'm looking a jacket.",
      "nota": "Buscar es «look for»: I'm looking for a jacket."
     },
     {
      "en": "Yes, I'm looking at a jacket.",
      "nota": "«Look at» es mirar. Para buscar se dice «look for»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "What size are you?",
    "es": "¿Qué talla es?"
   },
   {
    "quien": "tu",
    "en": "I'm a medium, I think.",
    "malas": [
     {
      "en": "I'm twenty-five years old.",
      "nota": "Te pregunta la talla, no la edad."
     },
     {
      "en": "I have medium.",
      "nota": "Se dice «I'm a medium» o «I wear a medium»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Here's a medium in black. Would you like to try it on?",
    "es": "Aquí hay una mediana en negro. ¿Quiere probársela?"
   },
   {
    "quien": "tu",
    "en": "Yes, please. Where are the fitting rooms?",
    "malas": [
     {
      "en": "Yes, please. Where are the fitting room?",
      "nota": "«Are» va con plural: the fitting rooms."
     },
     {
      "en": "No, I'd like to try it off.",
      "nota": "No existe «try it off». Probarse algo es «try it on»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Over there, on the right. How does it fit?",
    "es": "Allá, a la derecha. ¿Cómo le queda?"
   },
   {
    "quien": "tu",
    "en": "It's a little big. Do you have a small?",
    "malas": [
     {
      "en": "It fits me a little big.",
      "nota": "Se dice «It's a little big» (me queda un poco grande)."
     },
     {
      "en": "It's a little big. Do you have a smaller?",
      "nota": "Falta el sustantivo: «a smaller one» o «a small»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Yes, here you go. It's on sale for thirty dollars.",
    "es": "Sí, aquí tiene. Está en oferta en treinta dólares."
   },
   {
    "quien": "tu",
    "en": "Perfect. Can I pay by card?",
    "malas": [
     {
      "en": "Perfect. Can I pay for card?",
      "nota": "«Pay for» es pagar algo; con tarjeta es «pay by card»."
     },
     {
      "en": "Perfect. Can I pay with cash card?",
      "nota": "Elige uno: «by card» (con tarjeta) o «in cash» (en efectivo)."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Of course. Here's your receipt.",
    "es": "Claro. Aquí está su recibo."
   },
   {
    "quien": "tu",
    "en": "Thank you very much!",
    "malas": [
     {
      "en": "Thanks for nothing!",
      "nota": "«Thanks for nothing» es sarcástico y grosero."
     },
     {
      "en": "You're welcome!",
      "nota": "Ella te dio el recibo: tú das las gracias."
     }
    ]
   }
  ]
 },
 {
  "id": "doctor",
  "titulo": "En el doctor",
  "icono": "🩺",
  "nivel": "A2",
  "con": "Doctora",
  "avatar": "👩‍⚕️",
  "escena": "No te sientes bien y vas a consulta.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Good morning. What seems to be the problem?",
    "es": "Buenos días. ¿Qué le pasa?"
   },
   {
    "quien": "tu",
    "en": "I have a terrible headache.",
    "malas": [
     {
      "en": "I am a terrible headache.",
      "nota": "Así dices «soy un dolor de cabeza terrible». Usa «I have a headache»."
     },
     {
      "en": "It's problem.",
      "nota": "Describe tu síntoma: I have a…"
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "How long have you had it?",
    "es": "¿Desde cuándo lo tiene?"
   },
   {
    "quien": "tu",
    "en": "Since Monday. About three days.",
    "malas": [
     {
      "en": "For Monday.",
      "nota": "Con un día concreto se usa «since»: since Monday."
     },
     {
      "en": "Three days ago I have it.",
      "nota": "Di «for three days» o «since Monday»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Do you have a fever?",
    "es": "¿Tiene fiebre?"
   },
   {
    "quien": "tu",
    "en": "No, but I feel very tired.",
    "malas": [
     {
      "en": "No, but I feel very tiring.",
      "nota": "«Tiring» es algo que cansa. Tú te sientes «tired»."
     },
     {
      "en": "No, but I feel very tire.",
      "nota": "La palabra es «tired» (cansado)."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Okay. Take this medicine twice a day, after meals.",
    "es": "Bien. Tome esta medicina dos veces al día, después de comer."
   },
   {
    "quien": "tu",
    "en": "Twice a day, after meals. Should I rest?",
    "malas": [
     {
      "en": "Two times for day?",
      "nota": "Se dice «twice a day» o «two times a day»."
     },
     {
      "en": "Before meals, right?",
      "nota": "Dijo «after meals» (después de comer)."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Yes. Rest for a few days and drink lots of water.",
    "es": "Sí. Descanse unos días y tome mucha agua."
   },
   {
    "quien": "tu",
    "en": "Okay. Thank you, doctor.",
    "malas": [
     {
      "en": "Okay. I will drink lots of rest.",
      "nota": "Se descansa (rest) y se toma agua (drink water)."
     },
     {
      "en": "Okay. See you never, doctor!",
      "nota": "Suena grosero. Mejor: «Thank you, doctor»."
     }
    ]
   }
  ]
 },
 {
  "id": "devolver",
  "titulo": "Devolver un producto",
  "icono": "🛍️",
  "nivel": "B1",
  "con": "Empleado",
  "avatar": "🧑‍💼",
  "escena": "Compraste unos audífonos que no funcionan y vas a devolverlos.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Hi there. How can I help you today?",
    "es": "Hola. ¿En qué le puedo ayudar hoy?"
   },
   {
    "quien": "tu",
    "en": "Hi. I'd like to return these headphones. They don't work.",
    "malas": [
     {
      "en": "Hi. I'd like to return back these headphones.",
      "nota": "«Return» ya significa regresar; sobra «back»."
     },
     {
      "en": "Hi. These headphones doesn't work.",
      "nota": "Es plural: «don't work»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "I'm sorry to hear that. Do you have the receipt?",
    "es": "Lamento oír eso. ¿Tiene el recibo?"
   },
   {
    "quien": "tu",
    "en": "Yes, here it is. I bought them last week.",
    "malas": [
     {
      "en": "Yes, here it is. I buyed them last week.",
      "nota": "El pasado de «buy» es «bought»."
     },
     {
      "en": "Yes, here is it. I bought them last week.",
      "nota": "El orden es «here it is»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Would you like a refund or an exchange?",
    "es": "¿Quiere un reembolso o un cambio?"
   },
   {
    "quien": "tu",
    "en": "I'd prefer a refund, please.",
    "malas": [
     {
      "en": "Yes, please.",
      "nota": "Te dio dos opciones; elige una."
     },
     {
      "en": "I'd prefer to refund me.",
      "nota": "Di «I'd prefer a refund» o «I'd like my money back»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "No problem. The money will be back on your card in three to five days.",
    "es": "Sin problema. El dinero regresará a su tarjeta en tres a cinco días."
   },
   {
    "quien": "tu",
    "en": "Perfect. Thanks for your help.",
    "malas": [
     {
      "en": "Perfect. Thanks for your helping.",
      "nota": "Se dice «Thanks for your help»."
     },
     {
      "en": "Three to five weeks?",
      "nota": "Dijo días (days), no semanas (weeks)."
     }
    ]
   }
  ]
 },
 {
  "id": "departamento",
  "titulo": "Rentar un departamento",
  "icono": "🏠",
  "nivel": "B1",
  "con": "Propietario",
  "avatar": "👴",
  "escena": "Vas a ver un departamento que quieres rentar.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Hi, are you here to see the apartment?",
    "es": "Hola, ¿viene a ver el departamento?"
   },
   {
    "quien": "tu",
    "en": "Yes, I called yesterday about the one-bedroom.",
    "malas": [
     {
      "en": "Yes, I call yesterday about the one-bedroom.",
      "nota": "Es pasado: «I called»."
     },
     {
      "en": "Yes, I'm here to sell it.",
      "nota": "Tú vienes a verlo para rentarlo, no a venderlo."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Great. This is the living room and the kitchen. It's fully furnished.",
    "es": "Qué bien. Esta es la sala y la cocina. Está totalmente amueblado."
   },
   {
    "quien": "tu",
    "en": "It looks nice. How much is the rent?",
    "malas": [
     {
      "en": "It looks nicely. How much is the rent?",
      "nota": "Después de «look» (parecer) va un adjetivo: nice."
     },
     {
      "en": "It looks nice. How much does it cost the rent?",
      "nota": "Di «How much is the rent?»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "It's nine hundred a month. Utilities are not included.",
    "es": "Son novecientos al mes. Los servicios no están incluidos."
   },
   {
    "quien": "tu",
    "en": "Is there a security deposit?",
    "malas": [
     {
      "en": "Are there a security deposit?",
      "nota": "En singular es «Is there a…»."
     },
     {
      "en": "So utilities are included, right?",
      "nota": "Dijo que no están incluidos (not included)."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Yes, one month's rent. And the lease is for one year.",
    "es": "Sí, un mes de renta. Y el contrato es por un año."
   },
   {
    "quien": "tu",
    "en": "That sounds fair. Are pets allowed?",
    "malas": [
     {
      "en": "That sounds fair. Are pets allow?",
      "nota": "Es voz pasiva: «allowed»."
     },
     {
      "en": "That's sound fair. Are pets allowed?",
      "nota": "Se dice «That sounds fair»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Small pets are fine. Would you like to fill out an application?",
    "es": "Las mascotas pequeñas están bien. ¿Quiere llenar una solicitud?"
   },
   {
    "quien": "tu",
    "en": "Yes, I'd love to. Can I do it online?",
    "malas": [
     {
      "en": "Yes, I'd love to fill up it.",
      "nota": "Los formularios se «fill out», y el pronombre va en medio: fill it out."
     },
     {
      "en": "No, I'd like to fill out the apartment.",
      "nota": "Lo que se llena es la solicitud, no el departamento."
     }
    ]
   }
  ]
 },
 {
  "id": "entrevista",
  "titulo": "Entrevista de trabajo",
  "icono": "💼",
  "nivel": "B1",
  "con": "Ms. Carter",
  "avatar": "👩‍💼",
  "escena": "Estás en una entrevista para un puesto de atención a clientes.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "Thanks for coming in. Can you tell me a little about yourself?",
    "es": "Gracias por venir. ¿Me puede contar un poco sobre usted?"
   },
   {
    "quien": "tu",
    "en": "Sure. I've worked in customer service for five years.",
    "malas": [
     {
      "en": "Sure. I work in customer service since five years.",
      "nota": "Para algo que empezó en el pasado y sigue: «I've worked… for five years»."
     },
     {
      "en": "Sure. I'm single and I love pizza.",
      "nota": "En una entrevista habla de tu experiencia profesional."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Why do you want to work for our company?",
    "es": "¿Por qué quiere trabajar en nuestra empresa?"
   },
   {
    "quien": "tu",
    "en": "Because I admire your products and I'd like to grow here.",
    "malas": [
     {
      "en": "Because I'd like grow here.",
      "nota": "Después de «I'd like» va «to»: I'd like to grow."
     },
     {
      "en": "Because I need money and I'm bored.",
      "nota": "Es honesto, pero no da buena impresión. Habla de la empresa y de crecer."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "What is your greatest strength?",
    "es": "¿Cuál es su mayor fortaleza?"
   },
   {
    "quien": "tu",
    "en": "I'm very organized and I work well under pressure.",
    "malas": [
     {
      "en": "I'm very organize and I work well under pressure.",
      "nota": "El adjetivo es «organized»."
     },
     {
      "en": "My greatest strength is my weakness.",
      "nota": "No tiene sentido; menciona una cualidad concreta."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Have you ever dealt with a difficult customer?",
    "es": "¿Alguna vez ha atendido a un cliente difícil?"
   },
   {
    "quien": "tu",
    "en": "Yes. I listened carefully, apologized and solved the problem.",
    "malas": [
     {
      "en": "Yes. I listen carefully and solve the problem yesterday.",
      "nota": "Si cuentas algo que ya pasó, usa pasado: listened, solved."
     },
     {
      "en": "No, I have never deal with customers.",
      "nota": "Con «have never» va el participio: dealt."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Great. Do you have any questions for me?",
    "es": "Muy bien. ¿Tiene alguna pregunta para mí?"
   },
   {
    "quien": "tu",
    "en": "Yes. What does a typical day look like in this job?",
    "malas": [
     {
      "en": "Yes. What a typical day looks like?",
      "nota": "En las preguntas se usa «does»: What does a typical day look like?"
     },
     {
      "en": "No. When do I get paid?",
      "nota": "Preguntar solo por el pago suena mal; pregunta sobre el puesto."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Good question. We'll be in touch next week.",
    "es": "Buena pregunta. Nos comunicaremos la próxima semana."
   },
   {
    "quien": "tu",
    "en": "Thank you for your time. I look forward to hearing from you.",
    "malas": [
     {
      "en": "Thank you for your time. I look forward to hear from you.",
      "nota": "Después de «look forward to» va -ing: hearing."
     },
     {
      "en": "OK, call me tomorrow.",
      "nota": "Suena exigente; agradece y despídete con cortesía."
     }
    ]
   }
  ]
 },
 {
  "id": "opinion",
  "titulo": "Dar tu opinión",
  "icono": "🗣️",
  "nivel": "B2",
  "con": "Sam",
  "avatar": "🧔",
  "escena": "Platicas con un amigo sobre trabajar desde casa.",
  "pasos": [
   {
    "quien": "ellos",
    "en": "So, what do you think about working from home?",
    "es": "Oye, ¿qué opinas de trabajar desde casa?"
   },
   {
    "quien": "tu",
    "en": "In my opinion, it has more advantages than disadvantages.",
    "malas": [
     {
      "en": "In my opinion, it has more advantages that disadvantages.",
      "nota": "Para comparar se usa «than»."
     },
     {
      "en": "According to me, it's the best.",
      "nota": "«According to me» no se usa; di «In my opinion» o «I think»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Really? I feel like people get lonely at home.",
    "es": "¿En serio? Siento que la gente se siente sola en casa."
   },
   {
    "quien": "tu",
    "en": "That's a fair point, but you can still meet coworkers once a week.",
    "malas": [
     {
      "en": "That's a fair point, but you can still to meet coworkers.",
      "nota": "Después de «can» no va «to»."
     },
     {
      "en": "You're wrong and that's it.",
      "nota": "Para debatir con respeto, reconoce su punto: «That's a fair point, but…»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Maybe. But what about productivity?",
    "es": "Puede ser. ¿Pero qué hay de la productividad?"
   },
   {
    "quien": "tu",
    "en": "Actually, studies suggest many people are more productive at home.",
    "malas": [
     {
      "en": "Actually, studies suggest many people are more productives at home.",
      "nota": "Los adjetivos no llevan -s: productive."
     },
     {
      "en": "Actually, I am agree with you.",
      "nota": "Se dice «I agree», sin «am»."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "Hmm, I hadn't thought about it that way.",
    "es": "Mmm, no lo había pensado así."
   },
   {
    "quien": "tu",
    "en": "Well, it depends on the person and the job.",
    "malas": [
     {
      "en": "Well, it depends of the person and the job.",
      "nota": "Se dice «depends on»."
     },
     {
      "en": "Well, I won the argument.",
      "nota": "No es una competencia; cierra con una idea equilibrada."
     }
    ]
   },
   {
    "quien": "ellos",
    "en": "True. I guess a mix of both would be ideal.",
    "es": "Cierto. Creo que una mezcla de las dos cosas sería lo ideal."
   },
   {
    "quien": "tu",
    "en": "Exactly. I couldn't agree more.",
    "malas": [
     {
      "en": "Exactly. I couldn't agree less.",
      "nota": "«I couldn't agree less» significa que no estás nada de acuerdo."
     },
     {
      "en": "Exactly. I can't agree more.",
      "nota": "La expresión fija es «I couldn't agree more»."
     }
    ]
   }
  ]
 }
];
