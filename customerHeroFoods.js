import {heroFoods} from './heroFoods';
import rice from '../assets/images/customer/foods/sisig.webp';
import seafood from '../assets/images/customer/foods/shrimp.webp';
import cake from '../assets/images/customer/foods/cake.webp';
import shake from '../assets/images/customer/foods/shake.webp';

const [burger,pizza,chicken,pasta]=heroFoods;

const features=[
  {...pizza, headline:['A slice of joy.','Delivered fresh.'], light:'#925026', hot:true},
  {...burger, headline:['Big flavors.','Bigger cravings.'], light:'#8d4829', hot:true},
  {...chicken, headline:['Golden, crispy.','Simply delicious.'], light:'#9c5a22', hot:true},
  {name:'Pork Sisig Rice',category:'Rice Meals',image:rice,headline:['A taste of home.','Made for you.'],light:'#776033',hot:true},
  {...pasta, headline:['Comfort food.','Perfectly served.'], light:'#776338', hot:true},
  {name:'Garlic Butter Shrimp',category:'Seafood',image:seafood,headline:['Fresh flavors.','Worth every bite.'],light:'#316662',hot:true},
  {name:'Chocolate Cake',category:'Desserts',image:cake,headline:['Sweet moments.','Delivered to you.'],light:'#76465d'},
  {name:'Mango Shake',category:'Drinks',image:shake,headline:['Refresh yourself.','Sip something good.'],light:'#927024'},
];

export function getCustomerHeroFoods(products) {
  return features.flatMap(feature => {
    const product=products.find(item=>item.available&&item.category===feature.category&&item.name===feature.name);
    if (product) return [{...feature,description:product.description}];
    const alternative=products.find(item=>item.available&&item.category===feature.category);
    if (alternative) return [{...feature,name:alternative.name,image:alternative.image,
      fallback:feature.image,description:alternative.description,photo:true}];
    if (feature.category==='Seafood'&&!products.some(item=>item.category==='Seafood')) {
      return [{...feature,description:'Garlic butter shrimp with a bright squeeze of lemon. Featured inspiration.'}];
    }
    return [];
  });
}
