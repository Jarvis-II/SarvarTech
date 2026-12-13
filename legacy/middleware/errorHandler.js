const errors = {
  '22P02':'Мән пішімі жарамсыз / Неверный формат значения',
  '23502':'Міндетті өріс толтырылмаған / Обязательное поле отсутствует',
  '23503':'Байланысты жазба табылмады / Связанная запись не найдена',
  '23514':'Мән дерекқор тексерісінен өтпеді / Нарушено ограничение базы данных',
  '22007':'Неверная дата', '22008':'Неверная дата', '22003':'Число вне диапазона'
};
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (errors[err.code]) return res.status(400).json({error: errors[err.code]});
  if (err.status === 400 || err.status === 413) return res.status(err.status).json({error:'Некорректное тело запроса'});
  console.error(err); return res.status(500).json({error:'Сервердің ішкі қатесі / Внутренняя ошибка сервера'});
}
