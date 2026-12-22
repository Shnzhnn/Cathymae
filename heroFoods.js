import burgerBackground from '../assets/images/hero/backgrounds/burger.jpg';
import pizzaBackground from '../assets/images/hero/backgrounds/pizza.jpg';
import chickenBackground from '../assets/images/hero/backgrounds/chicken.jpg';
import pastaBackground from '../assets/images/hero/backgrounds/pasta.jpg';
import burger from '../assets/images/hero/foods/burger.png';
import pizza from '../assets/images/hero/foods/pizza.png';
import chicken from '../assets/images/hero/foods/chicken.png';
import pasta from '../assets/images/hero/foods/pasta.png';

export const heroFoods = [
  {
    name:'Classic Cheeseburger', category:'Burgers', image:burger, background:burgerBackground,
    headline:['Big Flavor.','Better Burgers.'],
    description:'Juicy beef, melted cheese, and fresh ingredients in every delicious bite.',
    ingredients:['leaf','tomato','sesame','cheese'],
  },
  {
    name:'Pepperoni Pizza', category:'Pizza', image:pizza, background:pizzaBackground,
    headline:['A Slice of','Happiness.'],
    description:'Freshly baked pizza loaded with your favorite toppings.',
    ingredients:['tomato','leaf','pepper'],
  },
  {
    name:'Crispy Fried Chicken', category:'Chicken', image:chicken, background:chickenBackground,
    headline:['Golden.','Extra Crispy.'],
    description:'Crunchy on the outside, tender and delicious on the inside.',
    ingredients:['pepper','sesame','leaf'],
  },
  {
    name:'Creamy Carbonara', category:'Pasta', image:pasta, background:pastaBackground,
    headline:['Twirl Into','Good Taste.'],
    description:'Rich and creamy pasta made to satisfy your cravings.',
    ingredients:['leaf','pepper','sesame'],
  },
];
