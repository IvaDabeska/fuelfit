import { cleanProduct } from './clean-product';

describe('cleanProduct', () => {
  it('reads a complete product, including numbers sent as text', () => {
    const product = cleanProduct({
      code: '1',
      product_name: ' Greek yoghurt ',
      brands: 'Fage,Total',
      nutriments: {
        'energy-kcal_100g': 57,
        proteins_100g: '10.3',
        carbohydrates_100g: 3,
        fat_100g: 0,
      },
    });
    expect(product).toEqual({
      code: '1',
      name: 'Greek yoghurt',
      brand: 'Fage',
      per100g: { kcal: 57, protein: 10.3, carbs: 3, fat: 0 },
    });
  });

  it('converts kJ when kcal is missing', () => {
    const product = cleanProduct({ product_name: 'Oats', nutriments: { energy_100g: 1548 } });
    expect(product?.per100g.kcal).toBe(370);
  });

  it('leaves out missing, negative and impossible values instead of using 0', () => {
    const product = cleanProduct({
      product_name: 'Mystery bar',
      nutriments: {
        'energy-kcal_100g': 2100,
        proteins_100g: -1,
        carbohydrates_100g: '',
        fat_100g: 250,
      },
    });
    expect(product?.per100g).toEqual({});
  });

  it('ignores per-serving values', () => {
    const product = cleanProduct({
      product_name: 'Cereal',
      nutriments: { 'energy-kcal_serving': 120, proteins_serving: 3 },
    });
    expect(product?.per100g).toEqual({});
  });

  it('drops products without a name and survives missing nutriments', () => {
    expect(cleanProduct({ product_name: '  ' })).toBeNull();
    expect(cleanProduct({ product_name: 'Bread', nutriments: null })?.per100g).toEqual({});
  });
});
