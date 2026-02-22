# Haircare Product Images

Place default/static haircare product images here.

These images are **bundled with the React app** at build time.

## Usage

```jsx
import shampooImg from './shampoo.jpg';
<img src={shampooImg} alt="Shampoo" />
```

## Suggested images
- `shampoo.jpg`
- `conditioner.jpg`
- `hair-mask.jpg`
- `hair-oil.jpg`
- `dry-shampoo.jpg`

> Note: Admin-uploaded product images are stored in `backend/uploads/products/`
> and served via `http://localhost:5000/uploads/products/<filename>`
